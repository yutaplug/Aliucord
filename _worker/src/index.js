// API for the Suggestions section of the site (assets/js/suggestions.js).
//
//   GET    /suggestions?status=open|tbd|done|all&sort=new|top|answered|done&cursor=<next>  public list, with each one's replies
//                              (answered: by its latest reply, done: by when it was marked done). The first page also has
//                              announcement: {"text", "updated_at"}, or null when there's none. counts has how many
//                              have each status, and recently_done: those marked done within RECENTLY_DONE_MS
//   PATCH  /announcement       admin: JSON {"text": "..."} sets the announcement above the suggestion form; an empty text removes it
//   POST   /suggestions        multipart form: text, name (optional), beta ("1" if sent from the Fixes beta), images, logs,
//                              website (honeypot)
//   POST   /suggestions/<id>/vote  JSON {"value": 1 | -1 | 0}, one vote per sender; 0 takes it back
//   POST   /suggestions/<id>/replies  multipart form: text, name (optional), images, logs, website (honeypot).
//                              Anyone; with the Authorization password it's the site owner's reply
//   POST   /suggestions/<id>/videos, /replies/<id>/videos  the video file itself as the body (admin or the message's sender):
//                              becomes the message's video, instead of the one it had. ?continue=1 as below
//   GET    /images/<id>        a screenshot
//   GET    /logs/<id>          admin or log reader: a log file (text/plain, or application/gzip as the browser packed it)
//   GET    /videos/<id>        a video (from KV; supports Range)
//   GET    /admin              204 if the Authorization password is right
//   PATCH  /suggestions/<id>   JSON {"status": "open" | "tbd" | "done"} (admin; its sender can only send "done"), {"priority": "low" | "medium" | "high" | "urgent" | null}
//                              (admin; null removes it), {"text": "..."} or {"beta": true | false} (admin or its sender),
//                              or several of them;
//                              or a multipart form (admin or its sender): text, beta ("1" or "0", unchanged without it),
//                              images and logs to add, and the
//                              ids of files to remove (remove_images, remove_logs, remove_videos). A message has no limit
//                              on files but one request does (MAX_REQUEST_FILES/BYTES), so the page adds the rest of a
//                              new message's files this way, with continue=1, which doesn't mark it edited
//   PATCH  /replies/<id>       JSON {"text": "..."} or the same form: its writer, or the site owner (who alone edits their own replies)
//   DELETE /suggestions/<id>   admin or its sender; admin only: ?ban=1 also bans the sender and removes all their suggestions, replies and votes
//   DELETE /replies/<id>       admin: ?ban=1 also bans the writer and removes everything they sent
//
// The log reader key (LOG_READ_KEY, sent like the password as "Authorization: Bearer <key>") can only read logs:
// download them, and see their ids and names in the list. It changes nothing and passes no other admin check.

// TBD (waiting for a reply) is an open suggestion with waiting = 1: the status column only allows open and done.
const STATUS_SQL = "CASE WHEN status = 'open' AND waiting = 1 THEN 'tbd' ELSE status END";
const STATUSES = ['open', 'tbd', 'done'];
const RECENTLY_DONE_MS = 24 * 60 * 60 * 1000; // the site says "in the last 24 hours"

const MIN_TEXT = 5;
const MAX_TEXT = 2000;
const MAX_IMAGE_BYTES = 1_500_000; // D1 stores at most 2 MB in one value
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const PAGE_SIZE = 30;
const HOUR = 60 * 60 * 1000;
const MAX_NAME = 32;
const VOTES_PER_HOUR = 100;
const FILE_KINDS = ['images', 'logs', 'videos']; // each is a table, and what remove_ takes
// For screenshots and logs in one request: D1 gets them as JSON, which takes many times their size of a Worker's 128 MB.
const MAX_REQUEST_FILES = 10;
const MAX_REQUEST_BYTES = 8_000_000;
const CONTINUE_TIME = 15 * 60 * 1000; // how long after sending a message its other files can follow
const MAX_LOG_BYTES = 1_500_000; // as stored: the browser gzips logs first, so the text itself can be far larger
const MAX_LOG_NAME = 100;
const REPLIES_PER_HOUR = 10;
const REPLIES_PER_DAY = 40;
// Videos are in KV (the MEDIA binding), not D1: its free plan takes 25 MiB in one value and 1 GB in all.
const MAX_VIDEO_BYTES = 25_000_000;
const MAX_VIDEOS_TOTAL = 950_000_000;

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
  const [resource, id, action, ...rest] = url.pathname.split('/').filter(Boolean);
  const method = request.method;
  if (rest.length) return notFound();

  if (resource === 'suggestions' && id && action === 'vote' && method === 'POST') {
    const suggestionId = parseId(id);
    return suggestionId ? vote(request, env, suggestionId) : notFound();
  }
  if (resource === 'suggestions' && id && action === 'replies' && method === 'POST') {
    const suggestionId = parseId(id);
    return suggestionId ? addReply(request, env, suggestionId) : notFound();
  }
  if ((resource === 'suggestions' || resource === 'replies') && id && action === 'videos' && method === 'POST') {
    const messageId = parseId(id);
    return messageId ? addVideo(request, url, env, resource, messageId) : notFound();
  }
  if (action) return notFound();

  if (resource === 'replies' && id && method === 'PATCH') {
    const replyId = parseId(id);
    return replyId ? editReply(request, env, replyId) : notFound();
  }
  if (resource === 'replies' && id && method === 'DELETE') {
    const replyId = parseId(id);
    if (!replyId) return notFound();
    if (!(await isAdmin(request, env))) return json({ error: 'Wrong password.' }, 401);
    return deleteReply(url, env, replyId);
  }
  if (resource === 'logs' && id && method === 'GET') {
    const logId = parseId(id);
    if (!logId) return notFound();
    if (!(await canReadLogs(request, env))) return json({ error: 'Wrong password.' }, 401);
    return getLog(env, logId);
  }

  if (resource === 'suggestions' && !id) {
    if (method === 'GET') return listSuggestions(request, url, env);
    if (method === 'POST') return createSuggestion(request, env);
  }
  if (resource === 'suggestions' && id) {
    const suggestionId = parseId(id);
    if (!suggestionId) return notFound();
    // Both check for themselves who may do what: the sender can edit, finish and delete their own too.
    if (method === 'PATCH') return updateSuggestion(request, env, suggestionId);
    if (method === 'DELETE') return deleteSuggestion(request, url, env, suggestionId);
    return notFound();
  }
  if (resource === 'videos' && id && method === 'GET') {
    const videoId = parseId(id);
    return videoId ? getVideo(request, env, videoId) : notFound();
  }
  if (resource === 'images' && id && method === 'GET') {
    const imageId = parseId(id);
    return imageId ? getImage(env, imageId) : notFound();
  }
  if (resource === 'announcement' && !id && method === 'PATCH') {
    return (await isAdmin(request, env)) ? setAnnouncement(request, env) : json({ error: 'Wrong password.' }, 401);
  }
  if (resource === 'admin' && !id && method === 'GET') {
    return (await isAdmin(request, env)) ? new Response(null, { status: 204 }) : json({ error: 'Wrong password.' }, 401);
  }
  return notFound();
}

async function setAnnouncement(request, env) {
  const body = await request.json().catch(() => null);
  if (typeof body?.text !== 'string') return json({ error: 'Invalid request.' }, 400);
  const text = body.text.replace(/\r\n?/g, '\n').trim();
  if (text.length > MAX_TEXT) return json({ error: `Keep it under ${MAX_TEXT} characters.` }, 400);
  if (text) {
    await env.DB.prepare('INSERT OR REPLACE INTO announcement (id, text, updated_at) VALUES (1, ?, ?)').bind(text, Date.now()).run();
  } else {
    await env.DB.prepare('DELETE FROM announcement').run();
  }
  return new Response(null, { status: 204 });
}

async function listSuggestions(request, url, env) {
  const status = url.searchParams.get('status');
  const sortParam = url.searchParams.get('sort');
  const top = sortParam === 'top';
  // Most recently marked done first; never-done ones (in All) come last.
  const recentlyDone = sortParam === 'done';
  // The one with the latest reply (from anyone) first; those without replies come last.
  const recentlyAnswered = sortParam === 'answered';
  // Newest first pages by id; the others by offset, since scores change and times aren't unique.
  const byOffset = top || recentlyDone || recentlyAnswered;
  const cursor = parseId(url.searchParams.get('cursor') ?? url.searchParams.get('before'));
  const sender = await senderHash(request, env);
  const where = [];
  const args = [];
  if (STATUSES.includes(status)) {
    where.push(`${STATUS_SQL} = ?`);
    args.push(status);
  }
  if (cursor && !byOffset) {
    where.push('s.id < ?');
    args.push(cursor);
  }
  const offset = byOffset && cursor ? cursor : 0;
  const sql = `SELECT s.id, s.text, s.name, ${STATUS_SQL} AS status, s.priority, s.beta, s.created_at, s.done_at, s.edited_at,` +
    ' COALESCE((SELECT SUM(value) FROM votes WHERE suggestion_id = s.id), 0) AS score,' +
    ' COALESCE((SELECT value FROM votes WHERE suggestion_id = s.id AND sender = ?), 0) AS my_vote,' +
    // Whether the one asking sent it: never the sender's hash itself.
    ' (s.sender = ?) AS mine' +
    ' FROM suggestions s' +
    (where.length ? ' WHERE ' + where.join(' AND ') : '') +
    (top ? ' ORDER BY score DESC, s.id DESC' : recentlyDone ? ' ORDER BY s.done_at IS NULL, s.done_at DESC, s.id DESC'
      // NULL counts as the smallest, so without a reply is last.
      : recentlyAnswered ? ' ORDER BY (SELECT MAX(created_at) FROM replies WHERE suggestion_id = s.id) DESC, s.id DESC'
      : ' ORDER BY s.id DESC') +
    ' LIMIT ? OFFSET ?';
  const [{ results: rows }, { results: countRows }, { results: [recent] }, announcement] = await env.DB.batch([
    env.DB.prepare(sql).bind(sender, sender, ...args, PAGE_SIZE + 1, offset),
    env.DB.prepare(`SELECT ${STATUS_SQL} AS state, COUNT(*) AS n FROM suggestions GROUP BY state`),
    env.DB.prepare("SELECT COUNT(*) AS n FROM suggestions WHERE status = 'done' AND done_at > ?").bind(Date.now() - RECENTLY_DONE_MS),
    ...(cursor ? [] : [env.DB.prepare('SELECT text, updated_at FROM announcement')]),
  ]);

  const items = rows.slice(0, PAGE_SIZE).map(({ mine, beta, ...row }) => ({
    ...row,
    beta: Boolean(beta),
    images: [],
    replies: [],
    logs: [],
    videos: [],
    mine: Boolean(mine),
  }));
  if (items.length) {
    const logReader = await canReadLogs(request, env);
    const byId = new Map(items.map(item => [item.id, item]));
    const marks = items.map(() => '?').join(',');
    const [{ results: images }, { results: replies }, { results: logs }, { results: videos }] = await env.DB.batch([
      env.DB.prepare(`SELECT id, suggestion_id, reply_id FROM images WHERE suggestion_id IN (${marks}) ORDER BY id`).bind(...byId.keys()),
      // Like a suggestion's "mine", the writers' hashes are only compared here, never sent.
      env.DB.prepare('SELECT r.id, r.suggestion_id, r.from_owner, r.name, r.text, r.created_at, r.edited_at,' +
        ' (r.sender = s.sender) AS by_sender, (r.sender = ?) AS mine' +
        ` FROM replies r JOIN suggestions s ON s.id = r.suggestion_id WHERE r.suggestion_id IN (${marks}) ORDER BY r.id`)
        .bind(sender, ...byId.keys()),
      env.DB.prepare(`SELECT id, suggestion_id, reply_id, name FROM logs WHERE suggestion_id IN (${marks}) ORDER BY id`).bind(...byId.keys()),
      env.DB.prepare(`SELECT id, suggestion_id, reply_id FROM videos WHERE suggestion_id IN (${marks}) ORDER BY id`).bind(...byId.keys()),
    ]);
    const repliesById = new Map();
    for (const { suggestion_id: suggestionId, from_owner: fromOwner, by_sender: bySender, mine: ownReply, ...reply } of replies) {
      const entry = {
        ...reply,
        from_owner: Boolean(fromOwner),
        by_sender: !fromOwner && Boolean(bySender),
        mine: !fromOwner && Boolean(ownReply),
        images: [],
        logs: [],
        videos: [],
      };
      repliesById.set(reply.id, entry);
      byId.get(suggestionId)?.replies.push(entry);
    }
    for (const image of images) {
      const owner = image.reply_id ? repliesById.get(image.reply_id) : byId.get(image.suggestion_id);
      owner?.images.push(image.id);
    }
    // Everyone sees that logs were sent. Only the site owner (and the log reader key) can download them; their names
    // are also shown to who sent them, to remove them.
    for (const log of logs) {
      const owner = log.reply_id ? repliesById.get(log.reply_id) : byId.get(log.suggestion_id);
      owner?.logs.push(logReader || owner.mine ? { id: log.id, name: log.name } : {});
    }
    for (const video of videos) {
      const owner = video.reply_id ? repliesById.get(video.reply_id) : byId.get(video.suggestion_id);
      owner?.videos.push(video.id);
    }
  }

  const counts = { open: 0, tbd: 0, done: 0 };
  for (const row of countRows) counts[row.state] = row.n;
  counts.recently_done = recent.n;
  return json({
    items,
    next: rows.length <= PAGE_SIZE ? null : byOffset ? offset + PAGE_SIZE : items[items.length - 1].id,
    counts,
    ...(announcement && { announcement: announcement.results[0] ?? null }),
    max_video_bytes: env.MEDIA ? MAX_VIDEO_BYTES : 0, // 0 when videos can't be sent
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
  const name = cleanName(form.get('name'));
  if ([...name].length > MAX_NAME) return json({ error: `Keep your name under ${MAX_NAME} characters.` }, 400);
  if (text.length < MIN_TEXT) return json({ error: `Write at least ${MIN_TEXT} characters.` }, 400);
  if (text.length > MAX_TEXT) return json({ error: `Keep it under ${MAX_TEXT} characters.` }, 400);

  const attachments = await readAttachments(form);
  if (attachments.error) return attachments.error;

  const now = Date.now();
  // One transaction, so a suggestion is never saved without its screenshots and logs.
  const newest = '(SELECT MAX(id) FROM suggestions)';
  const [inserted] = await env.DB.batch([
    env.DB.prepare("INSERT INTO suggestions (text, name, beta, status, created_at, sender) VALUES (?, ?, ?, 'open', ?, ?) RETURNING id")
      .bind(text, name || null, form.get('beta') === '1' ? 1 : 0, now, sender),
    ...attachmentRows(env, newest, null, attachments, now),
  ]);
  return json({ id: inserted.results[0].id }, 201);
}

async function addReply(request, env, id) {
  const admin = await isAdmin(request, env);
  const sender = admin ? null : await senderHash(request, env);
  const now = Date.now();
  const [found, banned, recent] = await env.DB.batch([
    env.DB.prepare('SELECT 1 FROM suggestions WHERE id = ?').bind(id),
    env.DB.prepare('SELECT 1 FROM bans WHERE sender = ?').bind(sender ?? ''),
    env.DB.prepare('SELECT COUNT(CASE WHEN created_at > ? THEN 1 END) AS lastHour, COUNT(*) AS lastDay' +
      ' FROM replies WHERE sender = ? AND created_at > ?').bind(now - HOUR, sender ?? '', now - 24 * HOUR),
  ]);
  if (!found.results.length) return notFound();
  if (!admin) {
    if (banned.results.length) return json({ error: "You can't reply to suggestions." }, 403);
    const { lastHour, lastDay } = recent.results[0];
    if (lastHour >= REPLIES_PER_HOUR || lastDay >= REPLIES_PER_DAY) {
      return json({ error: 'You replied a lot recently. Try again later.' }, 429);
    }
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'The reply could not be read. Try again.' }, 400);
  }
  // Bots fill in every field, people never see this one.
  if (form.get('website')) return json({ ok: true }, 201);
  const text = String(form.get('text') ?? '').replace(/\r\n?/g, '\n').trim();
  const name = admin ? '' : cleanName(form.get('name'));
  if ([...name].length > MAX_NAME) return json({ error: `Keep your name under ${MAX_NAME} characters.` }, 400);
  if (text.length > MAX_TEXT) return json({ error: `Keep the reply under ${MAX_TEXT} characters.` }, 400);
  const attachments = await readAttachments(form);
  if (attachments.error) return attachments.error;
  if (!text && !attachments.images.length && !attachments.logs.length) {
    return json({ error: 'Write a reply or attach a file.' }, 400);
  }

  const newest = '(SELECT MAX(id) FROM replies)';
  const [inserted] = await env.DB.batch([
    env.DB.prepare('INSERT INTO replies (suggestion_id, from_owner, sender, name, text, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING id')
      .bind(id, admin ? 1 : 0, sender, name || null, text, now),
    ...attachmentRows(env, String(id), newest, attachments, now),
  ]);
  return json({ id: inserted.results[0].id }, 201);
}

/** A name as shown: one line, without control or invisible formatting characters, spaces collapsed. */
function cleanName(raw) {
  return String(raw ?? '').replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ').replace(/\p{Cf}/gu, '').replace(/\s+/g, ' ').trim();
}

/** The screenshots and logs in a form, checked, or { error } with the response to send. */
async function readAttachments(form) {
  const imageFiles = form.getAll('images').filter(file => typeof file === 'object' && file.size > 0);
  const logFiles = form.getAll('logs').filter(file => typeof file === 'object' && file.size > 0);
  const bytes = [...imageFiles, ...logFiles].reduce((sum, file) => sum + file.size, 0);
  if (imageFiles.length + logFiles.length > MAX_REQUEST_FILES || bytes > MAX_REQUEST_BYTES) {
    return { error: json({ error: 'Too many files at once. Send fewer, then add the rest by editing.' }, 400) };
  }
  const images = [];
  for (const file of imageFiles) {
    if (file.size > MAX_IMAGE_BYTES) return { error: json({ error: 'A screenshot is too large.' }, 400) };
    const data = await file.arrayBuffer();
    const type = imageType(new Uint8Array(data));
    if (!type) return { error: json({ error: 'Screenshots must be PNG, JPEG, WebP or GIF images.' }, 400) };
    images.push({ type, data });
  }

  const logs = [];
  for (const file of logFiles) {
    if (file.size > MAX_LOG_BYTES) return { error: json({ error: `${file.name || 'A log file'} is too large.` }, 400) };
    const data = await file.arrayBuffer();
    const bytes = new Uint8Array(data);
    // The page sends logs gzipped; a browser that can't sends the text as it is.
    const gzip = bytes[0] === 0x1f && bytes[1] === 0x8b;
    if (!gzip && bytes.subarray(0, 8192).includes(0)) return { error: json({ error: 'Logs must be text files.' }, 400) };
    logs.push({ name: logName(file.name), type: gzip ? 'application/gzip' : 'text/plain', data });
  }

  return { images, logs };
}

/**
 * Saves the request's body as the video of the message with [id] ([kind]: suggestions or replies), replacing the one it
 * had. It comes on its own instead of in the message's form, because reading a form this large takes a Worker too long.
 */
async function addVideo(request, url, env, kind, id) {
  if (!env.MEDIA) return json({ error: "Videos can't be sent yet." }, 400);
  const row = await env.DB.prepare(kind === 'replies'
    ? 'SELECT suggestion_id, from_owner, sender, created_at FROM replies WHERE id = ?'
    : 'SELECT id AS suggestion_id, 0 AS from_owner, sender, created_at FROM suggestions WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  if (!(await isAdmin(request, env)) && (row.from_owner || !(await mayEdit(request, env, row.sender)))) {
    return json({ error: 'You can only add a video to your own messages.' }, 403);
  }
  const tooLarge = () => json({ error: `Videos can be up to ${MAX_VIDEO_BYTES / 1_000_000} MB.` }, 400);
  if (Number(request.headers.get('Content-Length')) > MAX_VIDEO_BYTES) return tooLarge();
  const data = await request.arrayBuffer();
  if (data.byteLength > MAX_VIDEO_BYTES) return tooLarge();
  const type = videoType(new Uint8Array(data, 0, Math.min(16, data.byteLength)));
  if (!type) return json({ error: 'Videos must be MP4, WebM or MOV files.' }, 400);

  const owner = kind === 'replies' ? 'reply_id = ?1' : 'suggestion_id = ?1 AND reply_id IS NULL';
  const [{ results: old }, { results: [{ total }] }] = await env.DB.batch([
    env.DB.prepare(`SELECT id, key, size FROM videos WHERE ${owner}`).bind(id),
    env.DB.prepare('SELECT COALESCE(SUM(size), 0) AS total FROM videos'),
  ]);
  if (total - old.reduce((sum, video) => sum + video.size, 0) + data.byteLength > MAX_VIDEOS_TOTAL) {
    return json({ error: "There's no space left for videos right now." }, 507);
  }
  const now = Date.now();
  const key = `videos/${crypto.randomUUID()}`;
  try {
    await env.MEDIA.put(key, data);
  } catch (error) {
    console.error(error);
    return json({ error: "The video couldn't be saved. Try again later." }, 500);
  }
  const isNew = url.searchParams.get('continue') === '1' && now - row.created_at < CONTINUE_TIME;
  try {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM videos WHERE id IN (SELECT value FROM json_each(?))').bind(JSON.stringify(old.map(video => video.id))),
      env.DB.prepare('INSERT INTO videos (suggestion_id, reply_id, key, type, size, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(row.suggestion_id, kind === 'replies' ? id : null, key, type, data.byteLength, now),
      ...(isNew ? [] : [env.DB.prepare(`UPDATE ${kind} SET edited_at = ? WHERE id = ?`).bind(now, id)]),
    ]);
  } catch (error) {
    await removeVideos(env, [key]);
    throw error;
  }
  await removeVideos(env, old.map(video => video.key));
  return new Response(null, { status: 204 });
}

async function removeVideos(env, keys) {
  if (!keys.length || !env.MEDIA) return;
  try {
    await Promise.all(keys.map(key => env.MEDIA.delete(key)));
  } catch (error) {
    console.error(error);
  }
}

/**
 * The rows for a message's screenshots and logs (from readAttachments).
 * [suggestion] and [reply] are SQL values (a number or a subquery).
 */
function attachmentRows(env, suggestion, reply, { images, logs }, now) {
  const replyValue = reply ?? 'NULL';
  return [
    ...images.map(image => env.DB
      .prepare(`INSERT INTO images (suggestion_id, reply_id, type, data) VALUES (${suggestion}, ${replyValue}, ?, ?)`)
      .bind(image.type, image.data)),
    ...logs.map(log => env.DB
      .prepare(`INSERT INTO logs (suggestion_id, reply_id, name, type, data, created_at) VALUES (${suggestion}, ${replyValue}, ?, ?, ?, ?)`)
      .bind(log.name, log.type, log.data, now)),
  ];
}

/** A log's file name, as shown to the site owner: no folders, no control characters, ending in .txt or .log. */
function logName(raw) {
  let name = String(raw ?? '').split(/[\\/]/).pop().replace(/[\p{Cc}\p{Cf}]/gu, '').trim();
  if (name.toLowerCase().endsWith('.gz')) name = name.slice(0, -3);
  if (!name) name = 'log.txt';
  if (!/\.(txt|log)$/i.test(name)) name += '.txt';
  return [...name].slice(-MAX_LOG_NAME).join('');
}

/** A PATCH's changes: { body } from JSON, or { body: { text, beta if given }, form } from a multipart form, which can also bring files. Null if unreadable. */
async function readEdit(request) {
  try {
    if (!(request.headers.get('Content-Type') ?? '').startsWith('multipart/form-data')) return { body: await request.json() };
    const form = await request.formData();
    const body = { text: String(form.get('text') ?? '') };
    if (form.has('beta')) body.beta = form.get('beta') === '1';
    return { body, form };
  } catch {
    return null;
  }
}

/**
 * What an edit does to a message's files: { added, removed, removedCount, left, owner, id }, or { error }. [owner]
 * is the SQL condition for the files of the message with [id], so only its own can be removed.
 */
async function readFileChanges(form, env, owner, id) {
  const added = form ? await readAttachments(form) : { images: [], logs: [] };
  if (added.error) return added;
  const removed = {};
  for (const kind of FILE_KINDS) {
    removed[kind] = JSON.stringify((form?.getAll('remove_' + kind) ?? []).map(parseId).filter(Boolean));
  }
  const counts = await env.DB.prepare('SELECT ' + FILE_KINDS.map((kind, index) =>
    `(SELECT COUNT(*) FROM ${kind} WHERE ${owner}) AS ${kind},` +
    ` (SELECT COUNT(*) FROM ${kind} WHERE ${owner} AND id IN (SELECT value FROM json_each(?${index + 2}))) AS removed_${kind}`)
    .join(', ')).bind(id, ...FILE_KINDS.map(kind => removed[kind])).first();
  const total = of => FILE_KINDS.reduce((sum, kind) => sum + of(kind), 0);
  const removedCount = total(kind => counts['removed_' + kind]);
  const addedCount = added.images.length + added.logs.length;
  return { added, removed, addedCount, removedCount, left: total(kind => counts[kind]) - removedCount + addedCount, owner, id };
}

/** Whether a PATCH changes a message, rather than nothing or only bringing the rest of a new message's files. */
function isEdit(form, row, text, files, now) {
  if (text !== row.text || files.removedCount) return true;
  return files.addedCount > 0 && !(form.get('continue') && now - row.created_at < CONTINUE_TIME);
}

/**
 * Runs [update] (statements) and the changes to the message's [files] (from readFileChanges, or null) in one
 * transaction.
 */
async function saveEdit(env, update, suggestion, reply, files, now) {
  const statements = [...update];
  let oldVideos = [];
  if (files?.removedCount) {
    const which = kind => `${kind} WHERE ${files.owner} AND id IN (SELECT value FROM json_each(?2))`;
    ({ results: oldVideos } = await env.DB.prepare('SELECT key FROM ' + which('videos')).bind(files.id, files.removed.videos).all());
    statements.push(...FILE_KINDS.map(kind => env.DB.prepare('DELETE FROM ' + which(kind)).bind(files.id, files.removed[kind])));
  }
  if (files?.addedCount) {
    statements.push(...attachmentRows(env, String(suggestion), reply && String(reply), files.added, now));
  }
  if (!statements.length) return;
  await env.DB.batch(statements);
  await removeVideos(env, oldVideos.map(video => video.key));
}

async function updateSuggestion(request, env, id) {
  const edit = await readEdit(request);
  if (!edit) return json({ error: 'Invalid request.' }, 400);
  const { body, form } = edit;
  if (!body || !['status', 'priority', 'beta', 'text'].some(key => key in body)) return json({ error: 'Nothing to change.' }, 400);
  const admin = await isAdmin(request, env);
  const row = await env.DB.prepare('SELECT sender, status, text, created_at FROM suggestions WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  const now = Date.now();
  const sets = [];
  const args = [];
  let files = null;
  if ('status' in body) {
    if (!STATUSES.includes(body.status)) return json({ error: 'Invalid status.' }, 400);
    if (!admin) {
      const refused = await refuseOthers(request, env, row.sender, 'mark it done');
      if (refused) return refused;
      if (body.status !== 'done') return json({ error: 'Only the developer can reopen a suggestion or mark it TBD.' }, 403);
    }
    // Marking a done one again keeps when it was done.
    if (admin || row.status !== body.status) {
      sets.push('status = ?', 'waiting = ?', 'done_at = ?');
      args.push(body.status === 'done' ? 'done' : 'open', body.status === 'tbd' ? 1 : 0, body.status === 'done' ? now : null);
    }
  }
  if ('priority' in body) {
    if (!admin) return json({ error: 'Wrong password.' }, 401);
    if (body.priority !== null && !PRIORITIES.includes(body.priority)) return json({ error: 'Invalid priority.' }, 400);
    sets.push('priority = ?');
    args.push(body.priority);
  }
  if (('text' in body || 'beta' in body) && !admin && !(await mayEdit(request, env, row.sender))) {
    return json({ error: 'Only the one who sent this suggestion can edit it.' }, 403);
  }
  if ('beta' in body) {
    if (typeof body.beta !== 'boolean') return json({ error: 'Invalid beta tag.' }, 400);
    sets.push('beta = ?'); // a tag, like priority: changing it doesn't mark the suggestion edited
    args.push(body.beta ? 1 : 0);
  }
  if ('text' in body) {
    const text = typeof body.text === 'string' ? body.text.replace(/\r\n?/g, '\n').trim() : '';
    if (text.length < MIN_TEXT) return json({ error: `Write at least ${MIN_TEXT} characters.` }, 400);
    if (text.length > MAX_TEXT) return json({ error: `Keep it under ${MAX_TEXT} characters.` }, 400);
    files = await readFileChanges(form, env, 'suggestion_id = ?1 AND reply_id IS NULL', id);
    if (files.error) return files.error;
    if (isEdit(form, row, text, files, now)) {
      sets.push('text = ?', 'edited_at = ?');
      args.push(text, now);
    }
  }
  const update = sets.length
    ? [env.DB.prepare(`UPDATE suggestions SET ${sets.join(', ')} WHERE id = ?`).bind(...args, id)]
    : [];
  await saveEdit(env, update, id, null, files, now);
  return new Response(null, { status: 204 });
}

async function editReply(request, env, id) {
  const edit = await readEdit(request);
  if (!edit) return json({ error: 'Invalid request.' }, 400);
  const { body, form } = edit;
  if (typeof body?.text !== 'string') return json({ error: 'Invalid reply.' }, 400);
  const row = await env.DB.prepare('SELECT suggestion_id, from_owner, sender, text, created_at FROM replies WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  const admin = await isAdmin(request, env);
  // The site owner edits any reply; anyone else only their own.
  if (!admin && (row.from_owner || !(await mayEdit(request, env, row.sender)))) {
    return json({ error: 'You can only edit your own replies.' }, 403);
  }
  const text = body.text.replace(/\r\n?/g, '\n').trim();
  if (text.length > MAX_TEXT) return json({ error: `Keep the reply under ${MAX_TEXT} characters.` }, 400);
  const files = await readFileChanges(form, env, 'reply_id = ?1', id);
  if (files.error) return files.error;
  if (!text && !files.left) return json({ error: 'Write a reply or keep a file, or delete the reply instead.' }, 400);
  const now = Date.now();
  const update = isEdit(form, row, text, files, now)
    ? [env.DB.prepare('UPDATE replies SET text = ?, edited_at = ? WHERE id = ?').bind(text, now, id)]
    : [];
  await saveEdit(env, update, row.suggestion_id, id, files, now);
  return new Response(null, { status: 204 });
}

/**
 * The response for someone who isn't a suggestion's [sender] (and not the site owner) and wants to [action] it, or null
 * for its sender. A wrong password answers 401, which logs the page out.
 */
async function refuseOthers(request, env, sender, action) {
  if (request.headers.has('Authorization')) return json({ error: 'Wrong password.' }, 401);
  if (await mayEdit(request, env, sender)) return null;
  return json({ error: `Only the one who sent this suggestion can ${action}.` }, 403);
}

/** Whether the one asking wrote something sent from [sender] and isn't banned. */
async function mayEdit(request, env, sender) {
  if (!sender) return false;
  const asking = await senderHash(request, env);
  if (asking !== sender) return false;
  return !(await env.DB.prepare('SELECT 1 FROM bans WHERE sender = ?').bind(asking).first());
}

async function vote(request, env, id) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  const value = body?.value;
  if (value !== 1 && value !== -1 && value !== 0) return json({ error: 'Invalid vote.' }, 400);

  const sender = await senderHash(request, env);
  const now = Date.now();
  const [banned, exists, recent] = await env.DB.batch([
    env.DB.prepare('SELECT 1 FROM bans WHERE sender = ?').bind(sender),
    env.DB.prepare('SELECT sender FROM suggestions WHERE id = ?').bind(id),
    env.DB.prepare('SELECT COUNT(*) AS n FROM votes WHERE sender = ? AND created_at > ?').bind(sender, now - HOUR),
  ]);
  if (banned.results.length) return json({ error: "You can't vote on suggestions." }, 403);
  if (!exists.results.length) return notFound();
  // No bumping (or burying) your own suggestion. Taking a vote back is still allowed.
  if (value !== 0 && exists.results[0].sender === sender) {
    return json({ error: "You can't vote on your own suggestion." }, 403);
  }
  if (value !== 0 && recent.results[0].n >= VOTES_PER_HOUR) {
    return json({ error: 'You voted a lot recently. Try again later.' }, 429);
  }

  const change = value === 0
    ? env.DB.prepare('DELETE FROM votes WHERE suggestion_id = ? AND sender = ?').bind(id, sender)
    : env.DB.prepare('INSERT INTO votes (suggestion_id, sender, value, created_at) VALUES (?, ?, ?, ?)' +
        ' ON CONFLICT (suggestion_id, sender) DO UPDATE SET value = excluded.value, created_at = excluded.created_at')
      .bind(id, sender, value, now);
  const [, score] = await env.DB.batch([
    change,
    env.DB.prepare('SELECT COALESCE(SUM(value), 0) AS score FROM votes WHERE suggestion_id = ?').bind(id),
  ]);
  return json({ score: score.results[0].score, my_vote: value });
}

async function deleteSuggestion(request, url, env, id) {
  const ban = url.searchParams.get('ban') === '1';
  const admin = await isAdmin(request, env);
  if (ban && !admin) return json({ error: 'Wrong password.' }, 401);
  const row = await env.DB.prepare('SELECT sender FROM suggestions WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  const refused = admin ? null : await refuseOthers(request, env, row.sender, 'delete it');
  if (refused) return refused;
  if (ban) return json({ deleted: await banSender(env, row.sender) });
  // KV holds the videos, so they're removed there too.
  const { results: videoRows } = await env.DB.prepare('SELECT key FROM videos WHERE suggestion_id = ?').bind(id).all();
  await env.DB.batch([
    ...['images', 'logs', 'videos', 'replies', 'votes'].map(table =>
      env.DB.prepare(`DELETE FROM ${table} WHERE suggestion_id = ?`).bind(id)),
    env.DB.prepare('DELETE FROM suggestions WHERE id = ?').bind(id),
  ]);
  await removeVideos(env, videoRows.map(video => video.key));
  return json({ deleted: 1 });
}

async function deleteReply(url, env, id) {
  const row = await env.DB.prepare('SELECT sender FROM replies WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  if (url.searchParams.get('ban') === '1' && row.sender) {
    await banSender(env, row.sender);
    return new Response(null, { status: 204 });
  }
  const { results: videoRows } = await env.DB.prepare('SELECT key FROM videos WHERE reply_id = ?').bind(id).all();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM images WHERE reply_id = ?').bind(id),
    env.DB.prepare('DELETE FROM logs WHERE reply_id = ?').bind(id),
    env.DB.prepare('DELETE FROM videos WHERE reply_id = ?').bind(id),
    env.DB.prepare('DELETE FROM replies WHERE id = ?').bind(id),
  ]);
  await removeVideos(env, videoRows.map(video => video.key));
  return new Response(null, { status: 204 });
}

/**
 * Bans [sender] and removes everything they sent: their suggestions (with everything under them), their
 * replies anywhere and their votes. Returns how many suggestions went.
 */
async function banSender(env, sender) {
  const theirs = 'SELECT id FROM suggestions WHERE sender = ?';
  const theirReplies = 'SELECT id FROM replies WHERE sender = ?';
  const { results: videoRows } = await env.DB
    .prepare(`SELECT key FROM videos WHERE suggestion_id IN (${theirs}) OR reply_id IN (${theirReplies})`)
    .bind(sender, sender)
    .all();
  const results = await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO bans (sender, created_at) VALUES (?, ?)').bind(sender, Date.now()),
    ...['images', 'logs', 'videos'].map(table => env.DB
      .prepare(`DELETE FROM ${table} WHERE suggestion_id IN (${theirs}) OR reply_id IN (${theirReplies})`).bind(sender, sender)),
    env.DB.prepare(`DELETE FROM replies WHERE sender = ? OR suggestion_id IN (${theirs})`).bind(sender, sender),
    env.DB.prepare(`DELETE FROM votes WHERE sender = ? OR suggestion_id IN (${theirs})`).bind(sender, sender),
    env.DB.prepare('DELETE FROM suggestions WHERE sender = ?').bind(sender),
  ]);
  await removeVideos(env, videoRows.map(video => video.key));
  return results[results.length - 1].meta.changes;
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

async function getLog(env, id) {
  const row = await env.DB.prepare('SELECT name, type, data FROM logs WHERE id = ?').bind(id).first();
  if (!row) return notFound();
  return new Response(new Uint8Array(row.data), {
    headers: {
      'Content-Type': row.type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'",
    },
  });
}

/** A video from KV, with Range support so players can seek. */
async function getVideo(request, env, id) {
  const row = await env.DB.prepare('SELECT key, type, size FROM videos WHERE id = ?').bind(id).first();
  if (!row || !env.MEDIA) return notFound();
  const range = parseRange(request.headers.get('Range'), row.size);
  if (range === false) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${row.size}` } });
  }
  // KV only gives whole values: a part is cut from it here.
  const whole = !range || (range.start === 0 && range.end === row.size - 1);
  const data = await env.MEDIA.get(row.key, { type: whole ? 'stream' : 'arrayBuffer', cacheTtl: 24 * 60 * 60 });
  if (!data) return notFound();
  const body = whole ? data.pipeThrough(new FixedLengthStream(row.size)) : new Uint8Array(data, range.start, range.end - range.start + 1);
  const headers = {
    'Content-Type': row.type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
  };
  if (!range) return new Response(body, { headers: { ...headers, 'Content-Length': String(row.size) } });
  return new Response(body, {
    status: 206,
    headers: {
      ...headers,
      'Content-Range': `bytes ${range.start}-${range.end}/${row.size}`,
      'Content-Length': String(range.end - range.start + 1),
    },
  });
}

/** A single `bytes=` range: null for none (the whole file), false for one that can't be served. */
function parseRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  let start;
  let end;
  if (!match[1]) {
    start = Math.max(0, size - Number(match[2]));
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  }
  if (start >= size || start > end) return false;
  return { start, end };
}

async function isAdmin(request, env) {
  return bearerIs(request, env.ADMIN_PASSWORD);
}

/** The site owner, or the log reader key: may download logs and see their names. */
async function canReadLogs(request, env) {
  return (await bearerIs(request, env.LOG_READ_KEY)) || isAdmin(request, env);
}

async function bearerIs(request, secret) {
  const header = request.headers.get('Authorization') ?? '';
  const given = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!given || !secret) return false;
  // Compare hashes so the comparison takes the same time whatever the input.
  const [a, b] = await Promise.all([sha256(given), sha256(secret)]);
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

function videoType(bytes) {
  const ascii = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return 'video/webm';
  if (ascii(4, 8) === 'ftyp') return ascii(8, 10) === 'qt' ? 'video/quicktime' : 'video/mp4';
  return null;
}
