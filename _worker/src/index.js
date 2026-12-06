// API for the Suggestions section of the site (assets/js/suggestions.js).
//
//   GET    /suggestions?status=open|done|all&before=<id>  public list, newest first
//   POST   /suggestions        multipart form: text, images (up to 3), website (honeypot)
//   GET    /images/<id>        a screenshot
//   GET    /admin              204 if the Authorization password is right
//   PATCH  /suggestions/<id>   admin: JSON {"status": "open" | "done"}
//   DELETE /suggestions/<id>   admin: ?ban=1 also bans the sender and removes all their suggestions

const MIN_TEXT = 5;
const MAX_TEXT = 2000;
const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 1_500_000; // D1 stores at most 2 MB in one value
const PAGE_SIZE = 30;
const HOUR = 60 * 60 * 1000;
const PER_HOUR = 5;
const PER_DAY = 20;

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let response;
    try {
      response = await route(request, env);
    } catch (error) {
      console.error(error);
      response = json({ error: 'Something went wrong. Try again later.' }, 500);
    }
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(cors)) headers.set(name, value);
    return new Response(response.body, { status: response.status, headers });
  },
};

async function route(request, env) {
  const url = new URL(request.url);
  const [resource, id, ...rest] = url.pathname.split('/').filter(Boolean);
  const method = request.method;
  if (rest.length) return notFound();

  if (resource === 'suggestions' && !id) {
    if (method === 'GET') return listSuggestions(url, env);
    if (method === 'POST') return createSuggestion(request, env);
  }
  if (resource === 'suggestions' && id) {
    const suggestionId = parseId(id);
    if (!suggestionId) return notFound();
    if (method !== 'PATCH' && method !== 'DELETE') return notFound();
    if (!(await isAdmin(request, env))) return json({ error: 'Wrong password.' }, 401);
    if (method === 'PATCH') return updateSuggestion(request, env, suggestionId);
    return deleteSuggestion(url, env, suggestionId);
  }
  if (resource === 'images' && id && method === 'GET') {
    const imageId = parseId(id);
    return imageId ? getImage(env, imageId) : notFound();
  }
  if (resource === 'admin' && !id && method === 'GET') {
    return (await isAdmin(request, env)) ? new Response(null, { status: 204 }) : json({ error: 'Wrong password.' }, 401);
  }
  return notFound();
}

async function listSuggestions(url, env) {
  const status = url.searchParams.get('status');
  const before = parseId(url.searchParams.get('before'));
  const where = [];
  const args = [];
  if (status === 'open' || status === 'done') {
    where.push('status = ?');
    args.push(status);
  }
  if (before) {
    where.push('id < ?');
    args.push(before);
  }
  const sql = 'SELECT id, text, status, created_at, done_at FROM suggestions' +
    (where.length ? ' WHERE ' + where.join(' AND ') : '') +
    ' ORDER BY id DESC LIMIT ?';
  const [{ results: rows }, { results: countRows }] = await env.DB.batch([
    env.DB.prepare(sql).bind(...args, PAGE_SIZE + 1),
    env.DB.prepare('SELECT status, COUNT(*) AS n FROM suggestions GROUP BY status'),
  ]);

  const items = rows.slice(0, PAGE_SIZE).map(row => ({ ...row, images: [] }));
  if (items.length) {
    const byId = new Map(items.map(item => [item.id, item]));
    const { results: images } = await env.DB
      .prepare(`SELECT id, suggestion_id FROM images WHERE suggestion_id IN (${items.map(() => '?').join(',')}) ORDER BY id`)
      .bind(...byId.keys())
      .all();
    for (const image of images) byId.get(image.suggestion_id)?.images.push(image.id);
  }

  const counts = { open: 0, done: 0 };
  for (const row of countRows) counts[row.status] = row.n;
  return json({
    items,
    next: rows.length > PAGE_SIZE ? items[items.length - 1].id : null,
    counts,
  }, 200, { 'Cache-Control': 'no-store' });
}

async function createSuggestion(request, env) {
  const sender = await senderHash(request, env);
  if (await env.DB.prepare('SELECT 1 FROM bans WHERE sender = ?').bind(sender).first()) {
    return json({ error: 'You can no longer send suggestions.' }, 403);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'The suggestion could not be read. Try again.' }, 400);
  }
  // Bots fill in every field, people never see this one.
  if (form.get('website')) return json({ ok: true }, 201);

  const text = String(form.get('text') ?? '').replace(/\r\n?/g, '\n').trim();
  if (text.length < MIN_TEXT) return json({ error: `Write at least ${MIN_TEXT} characters.` }, 400);
  if (text.length > MAX_TEXT) return json({ error: `Keep it under ${MAX_TEXT} characters.` }, 400);

  const files = form.getAll('images').filter(file => typeof file === 'object' && file.size > 0);
  if (files.length > MAX_IMAGES) return json({ error: `Add at most ${MAX_IMAGES} screenshots.` }, 400);
  const images = [];
  for (const file of files) {
    if (file.size > MAX_IMAGE_BYTES) return json({ error: 'A screenshot is too large.' }, 400);
    const data = await file.arrayBuffer();
    const type = imageType(new Uint8Array(data));
    if (!type) return json({ error: 'Screenshots must be PNG, JPEG, WebP or GIF images.' }, 400);
    images.push({ type, data });
  }

  const now = Date.now();
  const { lastHour, lastDay } = await env.DB
    .prepare('SELECT COUNT(CASE WHEN created_at > ? THEN 1 END) AS lastHour, COUNT(*) AS lastDay FROM suggestions WHERE sender = ? AND created_at > ?')
    .bind(now - HOUR, sender, now - 24 * HOUR)
    .first();
  if (lastHour >= PER_HOUR || lastDay >= PER_DAY) {
    return json({ error: 'You sent a lot of suggestions recently. Try again later.' }, 429);
  }

  // One transaction, so a suggestion is never saved without its screenshots.
  const [inserted] = await env.DB.batch([
    env.DB.prepare("INSERT INTO suggestions (text, status, created_at, sender) VALUES (?, 'open', ?, ?) RETURNING id")
      .bind(text, now, sender),
    ...images.map(image => env.DB
      .prepare('INSERT INTO images (suggestion_id, type, data) VALUES ((SELECT MAX(id) FROM suggestions), ?, ?)')
      .bind(image.type, image.data)),
  ]);
  return json({ id: inserted.results[0].id }, 201);
}

async function updateSuggestion(request, env, id) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  if (body?.status !== 'open' && body?.status !== 'done') return json({ error: 'Invalid status.' }, 400);
  const result = await env.DB
    .prepare('UPDATE suggestions SET status = ?, done_at = ? WHERE id = ?')
    .bind(body.status, body.status === 'done' ? Date.now() : null, id)
    .run();
  return result.meta.changes ? new Response(null, { status: 204 }) : notFound();
}

async function deleteSuggestion(url, env, id) {
  const row = await env.DB.prepare('SELECT sender FROM suggestions WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  if (url.searchParams.get('ban') === '1') {
    const [, , removed] = await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO bans (sender, created_at) VALUES (?, ?)').bind(row.sender, Date.now()),
      env.DB.prepare('DELETE FROM images WHERE suggestion_id IN (SELECT id FROM suggestions WHERE sender = ?)').bind(row.sender),
      env.DB.prepare('DELETE FROM suggestions WHERE sender = ?').bind(row.sender),
    ]);
    return json({ deleted: removed.meta.changes });
  }
  await env.DB.batch([
    env.DB.prepare('DELETE FROM images WHERE suggestion_id = ?').bind(id),
    env.DB.prepare('DELETE FROM suggestions WHERE id = ?').bind(id),
  ]);
  return json({ deleted: 1 });
}

async function getImage(env, id) {
  const row = await env.DB.prepare('SELECT type, data FROM images WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  return new Response(new Uint8Array(row.data), {
    headers: {
      'Content-Type': row.type,
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'",
    },
  });
}

async function isAdmin(request, env) {
  const header = request.headers.get('Authorization') ?? '';
  const given = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!given || !env.ADMIN_PASSWORD) return false;
  // Compare hashes so the comparison takes the same time whatever the input.
  const [a, b] = await Promise.all([sha256(given), sha256(env.ADMIN_PASSWORD)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

async function senderHash(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(env.IP_SALT), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip));
  return [...new Uint8Array(signature)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256(text) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
}

function imageType(bytes) {
  const starts = (...signature) => signature.every((byte, index) => bytes[index] === byte);
  if (starts(0x89, 0x50, 0x4e, 0x47)) return 'image/png';
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (starts(0x47, 0x49, 0x46, 0x38)) return 'image/gif';
  const ascii = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(/\s+/).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function parseId(value) {
  return /^[1-9]\d{0,15}$/.test(value ?? '') ? Number(value) : null;
}

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function notFound() {
  return json({ error: 'Not found.' }, 404);
}
