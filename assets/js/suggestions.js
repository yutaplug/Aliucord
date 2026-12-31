/* Suggestions section: sends suggestions to the API in _worker/ and lists them. */
(() => {
  const form = document.getElementById('suggestion-form');
  const browser = document.getElementById('suggestion-browser');
  if (!form || !browser) return;

  const api = (form.dataset.api || '').replace(/\/+$/, '');
  const MAX_BYTES = 1_500_000;
  const MAX_TEXT = 2000;
  const MIN_TEXT = 5;
  const MAX_LOG_BYTES = 1_500_000; // after gzip, as the server stores it
  // Files go to the server a few at a time (it can't take many in one request).
  const BATCH_FILES = 5;
  const BATCH_BYTES = 3_000_000;
  const PRIORITIES = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };
  const ADMIN_KEY = 'suggestions-admin';
  const NAME_KEY = 'suggestions-name';
  const SORT_KEY = 'suggestions-sort';

  const $ = id => document.getElementById(id);
  const nameField = $('suggestion-name');
  const textField = $('suggestion-text');
  const betaBox = $('suggestion-beta');
  const counter = $('suggestion-count');
  const fileInput = $('suggestion-images');
  const previews = $('suggestion-previews');
  const formStatus = $('suggestion-form-status');
  const submitButton = form.querySelector('button[type="submit"]');
  const list = $('suggestion-list');
  const listStatus = $('suggestion-list-status');
  const searchField = $('suggestion-search');
  const tabs = [...browser.querySelectorAll('.suggestion-tabs button')];
  const sortButtons = [...browser.querySelectorAll('.suggestion-sort button')];
  const adminBar = $('suggestion-admin-bar');
  const announcementBox = $('suggestion-announcement');
  const announceButton = $('suggestion-announce');
  const recentlyDone = $('suggestion-recently-done');
  const manage = $('suggestion-manage');
  const login = $('suggestion-login');
  const loginStatus = $('suggestion-login-status');

  let password = localStorage.getItem(ADMIN_KEY);
  let status = 'open';
  let sort = 'new';
  // The sorting picked last, also on an earlier visit. It's the one used wherever the tab has it.
  let pickedSort = localStorage.getItem(SORT_KEY);
  let searchText = '';
  let maxVideoBytes = 0; // from the server; 0 when it can't store videos
  let loadId = 0;
  let linkedId = null; // the suggestion a link opened, until the list has it

  function setStatus(element, message, tone) {
    element.textContent = message;
    if (tone) element.dataset.tone = tone;
    else delete element.dataset.tone;
  }

  async function request(path, options = {}) {
    const headers = new Headers(options.headers);
    if (options.admin) headers.set('Authorization', 'Bearer ' + password);
    let response;
    try {
      response = await fetch(api + path, { ...options, headers });
    } catch {
      throw new Error("Couldn't reach the server. Check your connection and try again.");
    }
    if (response.status === 401 && options.admin) {
      logOut();
      throw new Error('Your password was wrong or changed. Log in again.');
    }
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.error || 'Something went wrong. Try again later.');
    return body;
  }

  /* ---------- Sending ---------- */

  /** [parts] ({ field, file, name }) split into what goes in each request; always at least one, which can be empty. */
  function fileBatches(parts) {
    const batches = [[]];
    let bytes = 0;
    for (const part of parts) {
      const batch = batches[batches.length - 1];
      if (batch.length && (batch.length >= BATCH_FILES || bytes + part.file.size > BATCH_BYTES)) {
        batches.push([part]);
        bytes = part.file.size;
      } else {
        batch.push(part);
        bytes += part.file.size;
      }
    }
    return batches;
  }

  /**
   * Sends a message or an edit ([data], with its text) to [path] with the first of its files ([parts]), then adds
   * the others with PATCH editPath(response), and its video on its own after them. onProgress(text) says how far it
   * is. If some files couldn't be added after the message itself was saved, returns a text saying so (null when all
   * went well).
   */
  async function sendMessage(path, method, data, parts, editPath, onProgress) {
    const add = (form, batch) => batch.forEach(part => form.append(part.field, part.file, part.name));
    const videos = parts.filter(part => part.field === 'videos');
    const small = parts.filter(part => part.field !== 'videos');
    const progress = done => onProgress(small.length > BATCH_FILES ? `Uploading files… ${done} of ${small.length}` : 'Sending…');
    const admin = Boolean(password);
    const [first, ...others] = fileBatches(small);
    progress(0);
    add(data, first);
    const response = await request(path, { method, admin, body: data });
    let done = first.length;
    try {
      for (const batch of others) {
        progress(done);
        const more = new FormData();
        more.append('text', data.get('text'));
        more.append('continue', '1');
        add(more, batch);
        await request(editPath(response), { method: 'PATCH', admin, body: more });
        done += batch.length;
      }
      for (const video of videos) {
        onProgress('Uploading the video…');
        // continue=1: part of a new message, so it isn't marked edited.
        await request(`${editPath(response)}/videos${method === 'POST' ? '?continue=1' : ''}`, { method: 'POST', admin, body: video.file });
        done++;
      }
    } catch (error) {
      const missing = parts.length - done;
      return `Saved, but ${missing} file${missing === 1 ? '' : 's'} couldn't be added: ${error.message} You can add ${missing === 1 ? 'it' : 'them'} with Edit.`;
    }
    return null;
  }

  function updateCounter() {
    counter.textContent = `${textField.value.length} / ${MAX_TEXT}`;
  }
  textField.addEventListener('input', updateCounter);
  nameField.value = localStorage.getItem(NAME_KEY) || '';

  // Re-encode screenshots in the browser: makes them small enough to store and
  // strips metadata such as location from photos.
  async function prepareImage(file) {
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement('canvas');
      const attempts = [[2000, 0.9], [2000, 0.75], [1600, 0.75], [1280, 0.7], [1000, 0.65]];
      for (const [maxSide, quality] of attempts) {
        const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext('2d');
        context.fillStyle = '#fff'; // JPEG has no transparency
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        let blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        if (!blob || blob.type !== 'image/webp') {
          blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
        }
        if (blob && blob.size <= MAX_BYTES) return blob;
      }
      throw new Error('too large');
    } finally {
      bitmap.close();
    }
  }

  const LOG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>';
  const VIDEO_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="14" height="12" x="2" y="6" rx="2"/><path d="m16 10 6-3v10l-6-3"/></svg>';

  // Logs are gzipped in the browser (text shrinks about tenfold), so long logs still fit.
  async function packLog(file) {
    if (typeof CompressionStream === 'undefined') return file;
    const packed = await new Response(file.stream().pipeThrough(new CompressionStream('gzip'))).blob();
    return new File([packed], `${file.name}.gz`, { type: 'application/gzip' });
  }

  function sizeText(bytes) {
    return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
  }

  /**
   * "Attach logs" and "Add a video" buttons with the list of picked files, for the suggestion form and the
   * reply and edit boxes. report(message) shows a problem (or '' to clear it). parts are the files to send.
   * [sent] is the message being edited: its own files are listed too, and removed holds the ids of those taken out.
   */
  function attachmentPicker(report, sent) {
    // Files: picked ones (logs gzipped when the browser can, with shownName and shownSize), or { id, shownName } for
    // those the message already has.
    const logs = (sent?.logs ?? []).filter(log => log.id).map(log => ({ id: log.id, shownName: log.name }));
    const videos = (sent?.videos ?? []).map(id => ({ id, shownName: 'Video' }));
    const removed = { logs: [], videos: [] };
    const makeButton = (icon, accept, multiple, onFiles) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.className = 'suggestion-file';
      input.accept = accept;
      input.multiple = multiple;
      input.tabIndex = -1;
      input.setAttribute('aria-hidden', 'true');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'suggestion-button';
      button.innerHTML = icon;
      const label = document.createElement('span');
      button.append(label);
      button.addEventListener('click', () => input.click());
      input.addEventListener('change', async () => {
        const files = [...input.files];
        input.value = '';
        report('');
        button.disabled = true;
        try {
          await onFiles(files);
        } finally {
          render();
        }
      });
      return { button, input, label };
    };
    const logButton = makeButton(LOG_ICON, '.txt,.log,text/plain', true, async files => {
      for (const file of files) {
        if (!/\.(txt|log)$/i.test(file.name) && file.type !== 'text/plain') {
          report(`${file.name} isn't a .txt or .log file.`);
          continue;
        }
        const packed = await packLog(file).catch(() => file);
        if (packed.size > MAX_LOG_BYTES) {
          report(`${file.name} is too large.`);
          continue;
        }
        packed.shownName = file.name;
        packed.shownSize = file.size;
        logs.push(packed);
      }
    });
    const videoButton = makeButton(VIDEO_ICON, 'video/mp4,video/webm,video/quicktime', false, async ([file]) => {
      if (!file) return;
      if (!/^video\/(mp4|webm|quicktime)$/.test(file.type) && !/\.(mp4|m4v|webm|mov)$/i.test(file.name)) {
        report(`${file.name} isn't an MP4, WebM or MOV video.`);
        return;
      }
      if (file.size > maxVideoBytes) {
        report(`Videos can be up to ${maxVideoBytes / 1_000_000} MB. Try a shorter recording.`);
        return;
      }
      file.shownName = file.name;
      file.shownSize = file.size;
      videos.splice(0, videos.length, file).forEach(old => old.id && removed.videos.push(old.id));
    });
    const list = document.createElement('ul');
    list.className = 'suggestion-files';

    function render() {
      const entries = [
        ...videos.map(file => ({ file, icon: VIDEO_ICON, from: videos, gone: removed.videos })),
        ...logs.map(file => ({ file, icon: LOG_ICON, from: logs, gone: removed.logs })),
      ];
      list.replaceChildren(...entries.map(entry => {
        const item = document.createElement('li');
        item.innerHTML = entry.icon;
        const name = document.createElement('span');
        name.className = 'suggestion-file-name';
        name.textContent = entry.file.shownName;
        const size = document.createElement('span');
        size.className = 'suggestion-file-size';
        size.textContent = entry.file.id ? '' : sizeText(entry.file.shownSize);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'suggestion-file-remove';
        remove.setAttribute('aria-label', `Remove ${entry.file.shownName}`);
        remove.textContent = '×';
        remove.addEventListener('click', () => {
          entry.from.splice(entry.from.indexOf(entry.file), 1);
          if (entry.file.id) entry.gone.push(entry.file.id);
          render();
        });
        item.append(name, size, remove);
        return item;
      }));
      logButton.button.disabled = false;
      logButton.label.textContent = 'Attach logs';
      videoButton.button.hidden = !maxVideoBytes;
      videoButton.button.disabled = false;
      videoButton.label.textContent = videos.length ? 'Replace video' : 'Add a video';
    }
    render();

    return {
      buttons: [logButton.button, logButton.input, videoButton.button, videoButton.input],
      list,
      get count() { return logs.length + videos.length; },
      refresh: render,
      removed,
      get parts() {
        return [['logs', logs], ['videos', videos]]
          .flatMap(([field, files]) => files.filter(file => !file.id).map(file => ({ field, file, name: file.name })));
      },
      clear() {
        logs.length = 0;
        videos.length = 0;
        render();
      },
    };
  }

  const IMAGE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>';

  /**
   * Screenshots picked with [input] (a hidden file input) and shown as thumbnails in [shelf], for the
   * suggestion form and the reply and edit boxes. report(message) shows a problem (or '' to clear it). parts are
   * the re-encoded images to send. [sent] is the message being edited: its own screenshots are shown too, and
   * removed holds the ids of those taken out.
   */
  function screenshotPicker(input, shelf, report, sent) {
    // { blob, url }, or { id, url } for those the message already has
    const picked = (sent?.images ?? []).map(id => ({ id, url: `${api}/images/${id}` }));
    const removed = [];

    function show() {
      shelf.replaceChildren(...picked.map((shot, index) => {
        const item = document.createElement('li');
        const img = document.createElement('img');
        img.src = shot.url;
        img.alt = `Screenshot ${index + 1}`;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'suggestion-remove';
        remove.setAttribute('aria-label', `Remove screenshot ${index + 1}`);
        remove.textContent = '×';
        remove.addEventListener('click', () => {
          if (shot.id) removed.push(shot.id);
          else URL.revokeObjectURL(shot.url);
          picked.splice(picked.indexOf(shot), 1);
          show();
        });
        item.append(img, remove);
        return item;
      }));
    }

    input.addEventListener('change', async () => {
      const files = [...input.files];
      input.value = '';
      report('');
      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          report(`${file.name} isn't an image.`);
          continue;
        }
        try {
          const blob = await prepareImage(file);
          picked.push({ blob, url: URL.createObjectURL(blob) });
        } catch {
          report(`Couldn't add ${file.name}. Try a PNG or JPEG screenshot.`);
        }
      }
      show();
    });
    show();

    return {
      get count() { return picked.length; },
      removed,
      get parts() {
        return picked.filter(shot => shot.blob).map((shot, index) => (
          { field: 'images', file: shot.blob, name: `screenshot-${index + 1}.${shot.blob.type.split('/')[1]}` }));
      },
      clear() {
        picked.splice(0).forEach(shot => shot.blob && URL.revokeObjectURL(shot.url));
        show();
      },
    };
  }

  /**
   * The attach buttons (tools) of a reply or edit box, with what's picked in them (shelf and list). [sent] is the
   * message being edited, if any: its own files are there too, and can be removed.
   */
  function messageFiles(report, sent) {
    const input = document.createElement('input');
    input.type = 'file';
    input.className = 'suggestion-file';
    input.accept = 'image/png,image/jpeg,image/webp,image/gif';
    input.multiple = true;
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'suggestion-button';
    button.innerHTML = IMAGE_ICON;
    button.append('Add screenshots');
    button.addEventListener('click', () => input.click());
    const shelf = document.createElement('ul');
    shelf.className = 'suggestion-previews';
    const shots = screenshotPicker(input, shelf, report, sent);
    const files = attachmentPicker(report, sent);
    const tools = document.createElement('div');
    tools.className = 'suggestion-toolbar';
    tools.append(button, input, ...files.buttons);
    return {
      elements: [tools, shelf, files.list],
      get count() { return shots.count + files.count; },
      get parts() { return [...shots.parts, ...files.parts]; },
      addRemoved(data) {
        for (const [kind, ids] of Object.entries({ images: shots.removed, ...files.removed })) {
          // A new video replaces the old one on the server, once it's there.
          if (kind === 'videos' && files.parts.some(part => part.field === 'videos')) continue;
          ids.forEach(id => data.append(`remove_${kind}`, id));
        }
      },
      clear() { shots.clear(); files.clear(); },
    };
  }

  const reportForm = message => setStatus(formStatus, message, message ? 'error' : undefined);
  const formShots = screenshotPicker(fileInput, previews, reportForm);
  const formFiles = attachmentPicker(reportForm);
  fileInput.after(...formFiles.buttons);
  previews.after(formFiles.list);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = textField.value.trim();
    if (text.length < MIN_TEXT) {
      setStatus(formStatus, `Write at least ${MIN_TEXT} characters.`, 'error');
      textField.focus();
      return;
    }
    const data = new FormData();
    const name = nameField.value.trim();
    data.append('text', text);
    data.append('name', name);
    if (betaBox.checked) data.append('beta', '1');
    data.append('website', form.elements.website.value);

    submitButton.disabled = true;
    try {
      const problem = await sendMessage('/suggestions', 'POST', data, [...formShots.parts, ...formFiles.parts],
        sent => `/suggestions/${sent.id}`, message => setStatus(formStatus, message));
      if (name) localStorage.setItem(NAME_KEY, name);
      else localStorage.removeItem(NAME_KEY);
      textField.value = '';
      betaBox.checked = false;
      updateCounter();
      formShots.clear();
      formFiles.clear();
      setStatus(formStatus, problem ?? 'Thanks! Your suggestion was sent.', problem ? 'error' : 'success');
      selectTab('open');
    } catch (error) {
      setStatus(formStatus, error.message, 'error');
    } finally {
      submitButton.disabled = false;
    }
  });

  /* ---------- Formatting ---------- */

  // Messages are stored as they were typed. Formatting is made here from DOM nodes, never as HTML, so nothing in a
  // message can add its own markup. It's Discord's Markdown, which is what people here know (__text__ is underlined).

  const MAX_NESTING = 6;
  const WORD = /[\p{L}\p{N}_]/u;
  const URL_START = /^https?:\/\/[^\s<>"]*[^\s<>"'.,:;!?)\]*~]/i;
  const MASKED_LINK = /^\[([^\[\]\n]+)\]\((https?:\/\/[^\s()<>"]+)\)/i;
  const SUGGESTION_LINK = /^#([1-9]\d{0,4})(?![\p{L}\p{N}_])/u;
  // [pattern, element, whether it only counts between words, so snake_case and 2*3*4 stay as they are]
  const STYLES = [
    [/^\*\*(?=\S)([\s\S]*?\S)\*\*(?!\*)/, 'strong', false],
    [/^__(?=\S)([\s\S]*?\S)__(?!_)/, 'u', false],
    [/^~~(?=\S)([\s\S]*?\S)~~/, 's', false],
    [/^\*(?![\s*])([\s\S]*?[^\s*])\*(?![\p{L}\p{N}_*])/u, 'em', true],
    [/^_(?![\s_])([\s\S]*?[^\s_])_(?![\p{L}\p{N}_])/u, 'em', true],
  ];

  function externalLink(url, text) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = text;
    link.title = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer nofollow';
    return link;
  }

  /** [text]'s bold, links and so on, as nodes. [trusted]: written by the site owner, see formatted(). */
  function inlineNodes(text, trusted, depth = 0) {
    const nodes = [];
    let plain = '';
    const add = (node, length) => {
      if (plain) nodes.push(plain);
      plain = '';
      nodes.push(node);
      return length;
    };
    /** Adds what starts at [index], if it's more than plain text, and returns its length. */
    const take = index => {
      const char = text[index];
      if (!'\\`hH[#*_~'.includes(char)) return 0;
      const rest = text.slice(index);
      const afterWord = index > 0 && WORD.test(text[index - 1]);
      let match;
      if (char === '\\') {
        if (!/^\\[\\`*_~#\[\]>-]/.test(rest)) return 0;
        plain += rest[1];
        return 2;
      }
      if (char === '`') {
        match = /^`([^`\n]+)`/.exec(rest);
        if (!match) return 0;
        const code = document.createElement('code');
        code.textContent = match[1];
        return add(code, match[0].length);
      }
      if (char === 'h' || char === 'H') {
        match = !afterWord && URL_START.exec(rest);
        return match ? add(externalLink(match[0], match[0]), match[0].length) : 0;
      }
      if (char === '[') {
        match = trusted && MASKED_LINK.exec(rest);
        return match ? add(externalLink(match[2], match[1]), match[0].length) : 0;
      }
      if (char === '#') {
        match = !afterWord && !/[#&/]/.test(text[index - 1] ?? '') && SUGGESTION_LINK.exec(rest);
        if (!match) return 0;
        const link = document.createElement('a');
        link.href = '#suggestion-' + match[1];
        link.textContent = match[0];
        link.title = 'Open suggestion ' + match[0];
        return add(link, match[0].length);
      }
      if (depth >= MAX_NESTING) return 0;
      for (const [pattern, tag, betweenWords] of STYLES) {
        if (betweenWords && afterWord) continue;
        match = pattern.exec(rest);
        if (!match) continue;
        const element = document.createElement(tag);
        element.append(...inlineNodes(match[1], trusted, depth + 1));
        return add(element, match[0].length);
      }
      return 0;
    };
    for (let index = 0; index < text.length;) {
      const length = take(index);
      if (!length) plain += text[index];
      index += length || 1;
    }
    if (plain) nodes.push(plain);
    return nodes;
  }

  /** [text]'s lines as paragraphs, headings, lists and quotes. */
  function blockNodes(text, trusted, inQuote = false) {
    const blocks = [];
    let lines = []; // plain ones, kept together with the empty lines between them
    let quote = [];
    let items = null; // the list being filled, { element, kind }
    const endLines = () => {
      const run = lines.join('\n').replace(/^(?:[^\S\n]*\n)+|\s+$/g, '');
      lines = [];
      if (!run) return;
      const paragraph = document.createElement('p');
      paragraph.append(...inlineNodes(run, trusted));
      blocks.push(paragraph);
    };
    const endQuote = () => {
      if (!quote.length) return;
      const element = document.createElement('blockquote');
      element.append(...blockNodes(quote.join('\n'), trusted, true));
      quote = [];
      blocks.push(element);
    };
    for (const line of text.split('\n')) {
      const quoted = !inQuote && /^>(?: (.*)|$)/.exec(line);
      if (quoted) {
        endLines();
        items = null;
        quote.push(quoted[1] ?? '');
        continue;
      }
      endQuote();
      const heading = /^(#{1,3}) +(\S.*)$/.exec(line);
      const item = /^(\s*)(?:[-*]|(\d{1,4})\.) +(\S.*)$/.exec(line);
      if (heading) {
        endLines();
        items = null;
        // Not a real heading: those are the page's own topics.
        const element = document.createElement('p');
        element.className = 'suggestion-heading is-level-' + heading[1].length;
        element.append(...inlineNodes(heading[2], trusted));
        blocks.push(element);
      } else if (item) {
        endLines();
        const [, indent, number, content] = item;
        const nested = indent.length >= 2;
        const kind = (number ? 'ol' : 'ul') + nested;
        if (items?.kind !== kind) {
          const element = document.createElement(number ? 'ol' : 'ul');
          if (number) element.start = Number(number);
          element.classList.toggle('is-nested', nested);
          items = { element, kind };
          blocks.push(element);
        }
        const entry = document.createElement('li');
        entry.append(...inlineNodes(content, trusted));
        items.element.append(entry);
      } else {
        items = null;
        lines.push(line);
      }
    }
    endLines();
    endQuote();
    return blocks;
  }

  /**
   * A message's [text] with its formatting, and #123 linked to that suggestion. Only [trusted] text (the site
   * owner's) can have links that show other text than their address: anyone can write here, and could hide a harmful
   * link behind a harmless name.
   */
  function formatted(text, trusted) {
    const box = document.createElement('div');
    box.className = 'suggestion-text';
    // Every second part is what's inside a code block.
    text.split(/```(?:[\w+-]*\n)?([\s\S]+?)```/).forEach((part, index) => {
      if (index % 2 === 0) {
        box.append(...blockNodes(part, trusted));
        return;
      }
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = part.replace(/\n$/, '');
      pre.append(code);
      box.append(pre);
    });
    return box;
  }

  /* ---------- Listing ---------- */

  // TBD: the developer is waiting for a reply.
  const STATUSES = { open: 'Open', tbd: 'TBD', done: 'Done' };

  // To the second, in the reader's own time zone.
  const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' });

  function renderSuggestion(item) {
    // The API before reply threads sent one owner reply as item.reply.
    item.replies ??= item.reply ? [{ id: 0, from_owner: true, text: item.reply, created_at: item.reply_at ?? item.created_at, logs: [], videos: [] }] : [];
    const li = document.createElement('li');
    li.className = 'suggestion';
    li.dataset.id = item.id;
    li.id = `suggestion-${item.id}`; // what #123 in a message links to
    // What the search box looks through: the suggestion, its beta tag, its replies, and who wrote them.
    li.dataset.search = [item.text, item.name, item.beta && 'beta', ...item.replies.flatMap(reply => [reply.text, reply.name])]
      .filter(Boolean).join('\n').toLowerCase();

    const meta = document.createElement('div');
    meta.className = 'suggestion-meta';
    const badge = document.createElement('span');
    badge.className = `status-badge status-${item.status}`;
    badge.textContent = STATUSES[item.status] ?? 'Open';
    if (item.status === 'tbd') badge.title = 'Waiting for a reply';
    const time = document.createElement('time');
    time.dateTime = new Date(item.created_at).toISOString();
    time.textContent = dateFormat.format(item.created_at);
    const author = document.createElement('span');
    author.className = 'suggestion-author' + (item.name ? '' : ' is-anonymous');
    author.textContent = item.name || 'Anonymous';
    const number = document.createElement('span');
    number.className = 'suggestion-number';
    number.textContent = '#' + item.id;
    meta.append(badge);
    if (PRIORITIES[item.priority]) {
      const priority = document.createElement('span');
      priority.className = `status-badge priority-${item.priority}`;
      priority.textContent = `${PRIORITIES[item.priority]} priority`;
      meta.append(priority);
    }
    if (item.beta) {
      const beta = document.createElement('span');
      beta.className = 'status-badge tag-beta';
      beta.textContent = 'Beta';
      beta.title = 'Sent by someone using the Fixes beta';
      meta.append(beta);
    }
    meta.append(number, author, time);
    if (item.edited_at) meta.append(editedMark(item.edited_at));
    if (item.status === 'done' && item.done_at) {
      const done = document.createElement('span');
      done.textContent = `· done ${dateFormat.format(item.done_at)}`;
      meta.append(done);
    }

    const text = formatted(item.text, false);
    const body = document.createElement('div');
    body.className = 'suggestion-body';
    body.append(meta, text);
    li.append(renderVotes(item), body);

    body.append(...renderAttachments(item));
    if (item.replies.length) body.append(renderThread(item));
    if (password) body.append(renderAdminActions(item, li, text));
    else body.append(renderReplyButton(item, text));
    return li;
  }

  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';

  function renderVotes(item) {
    const box = document.createElement('div');
    box.className = 'suggestion-votes';
    const up = document.createElement('button');
    const down = document.createElement('button');
    const score = document.createElement('span');
    up.type = down.type = 'button';
    up.className = 'suggestion-vote is-up';
    down.className = 'suggestion-vote is-down';
    up.innerHTML = down.innerHTML = ARROW;
    up.setAttribute('aria-label', 'Upvote');
    down.setAttribute('aria-label', 'Downvote');
    score.className = 'suggestion-score';
    let current = item.my_vote || 0;
    const show = (value, total) => {
      current = value;
      up.setAttribute('aria-pressed', String(value === 1));
      down.setAttribute('aria-pressed', String(value === -1));
      score.textContent = total;
      score.setAttribute('aria-label', `Score ${total}`);
    };
    show(current, item.score || 0);
    const cast = async value => {
      const target = current === value ? 0 : value; // pressing again takes the vote back
      const previous = [current, Number(score.textContent)];
      show(target, previous[1] - current + target); // update right away, undo on error
      up.disabled = down.disabled = true;
      try {
        const result = await request(`/suggestions/${item.id}/vote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: target }),
        });
        show(result.my_vote, result.score);
      } catch (error) {
        show(...previous);
        alert(error.message);
      } finally {
        up.disabled = down.disabled = false;
      }
    };
    if (item.mine) {
      // The server refuses votes on your own suggestion.
      box.classList.add('is-own');
      up.disabled = down.disabled = true;
      box.title = "You can't vote on your own suggestion";
    } else {
      up.addEventListener('click', () => cast(1));
      down.addEventListener('click', () => cast(-1));
    }
    box.append(up, score, down);
    return box;
  }

  /**
   * A message's screenshots (opened full size in a new tab), videos (played in place) and logs (only the site
   * owner gets their names and can open them).
   */
  function renderAttachments(entry) {
    const parts = [];
    if (entry.images?.length) {
      const box = document.createElement('div');
      box.className = 'suggestion-images';
      entry.images.forEach((id, index) => {
        const link = document.createElement('a');
        link.href = `${api}/images/${id}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const img = document.createElement('img');
        img.src = link.href;
        img.alt = `Screenshot ${index + 1}`;
        img.loading = 'lazy';
        link.append(img);
        box.append(link);
      });
      parts.push(box);
    }
    if (entry.videos?.length) {
      const box = document.createElement('div');
      box.className = 'suggestion-videos';
      entry.videos.forEach(id => {
        const video = document.createElement('video');
        video.src = `${api}/videos/${id}`;
        video.controls = true;
        video.preload = 'metadata';
        video.playsInline = true;
        box.append(video);
      });
      parts.push(box);
    }
    if (entry.logs?.length) {
      const box = document.createElement('div');
      box.className = 'suggestion-logs';
      const openable = entry.logs.filter(log => log.id);
      if (password && openable.length) {
        openable.forEach(log => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'suggestion-log';
          button.innerHTML = LOG_ICON;
          button.append(log.name);
          button.addEventListener('click', async () => {
            button.disabled = true;
            try {
              await openLog(log);
            } catch (error) {
              alert(error.message);
            } finally {
              button.disabled = false;
            }
          });
          box.append(button);
        });
      } else {
        const note = document.createElement('span');
        note.className = 'suggestion-log is-private';
        note.innerHTML = LOG_ICON;
        const count = entry.logs.length;
        note.append(`${count} log file${count === 1 ? '' : 's'} attached (only the developer can open them)`);
        box.append(note);
      }
      parts.push(box);
    }
    return parts;
  }

  // Logs need the password, so they're fetched here and shown from a blob instead of linked.
  async function openLog(log) {
    let response;
    try {
      response = await fetch(`${api}/logs/${log.id}`, { headers: { Authorization: 'Bearer ' + password } });
    } catch {
      throw new Error("Couldn't reach the server. Check your connection and try again.");
    }
    if (response.status === 401) {
      logOut();
      throw new Error('Your password was wrong or changed. Log in again.');
    }
    if (!response.ok) throw new Error("Couldn't open the log.");
    let blob = await response.blob();
    if (response.headers.get('Content-Type') === 'application/gzip') {
      if (typeof DecompressionStream === 'undefined') throw new Error("This browser can't unpack the log.");
      blob = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([blob], { type: 'text/plain' }));
    link.download = log.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  }

  function editedMark(at) {
    const mark = document.createElement('span');
    mark.className = 'suggestion-edited';
    mark.textContent = '(edited)';
    mark.title = `Edited ${dateFormat.format(at)}`;
    return mark;
  }

  /** The "I'm using the Fixes beta" checkbox for the edit box, like the one in the suggestion form. */
  function betaCheckbox(checked) {
    const label = document.createElement('label');
    label.className = 'suggestion-check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = checked;
    label.append(box, "I'm using the Fixes beta");
    return { label, box };
  }

  /**
   * Swaps [shown] (the text of [message], a suggestion or reply) for a box to edit it and attach or remove files,
   * saved with PATCH [path]. [min] is the shortest text allowed (0 for replies, which can be just files).
   */
  function editMessage(shown, message, path, min) {
    if (shown.nextElementSibling?.classList.contains('suggestion-edit')) return;
    const value = message.text;
    const editor = document.createElement('form');
    editor.className = 'suggestion-reply-editor suggestion-edit';
    const field = document.createElement('textarea');
    field.rows = Math.min(10, Math.max(3, value.split('\n').length + 1));
    field.maxLength = MAX_TEXT;
    field.value = value;
    field.setAttribute('aria-label', 'Edit text');
    const row = document.createElement('div');
    row.className = 'suggestion-admin-actions';
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'suggestion-button suggestion-button-primary';
    save.textContent = 'Save';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'suggestion-button';
    cancel.textContent = 'Cancel';
    const status = document.createElement('p');
    status.className = 'suggestion-status';
    status.setAttribute('role', 'status');
    const files = messageFiles(problem => setStatus(status, problem, problem ? 'error' : undefined), message);
    // The box shows the message's files itself, so they can be removed there.
    const attached = [...shown.parentElement.children]
      .filter(element => element.matches('.suggestion-images, .suggestion-videos, .suggestion-logs'));
    const wasHidden = shown.hidden;
    cancel.addEventListener('click', () => {
      files.clear();
      editor.remove();
      shown.hidden = wasHidden;
      attached.forEach(element => { element.hidden = false; });
    });
    row.append(save, cancel);
    // Only suggestions have a beta tag.
    const beta = 'beta' in message ? betaCheckbox(message.beta) : null;
    editor.append(field, ...(beta ? [beta.label] : []), ...files.elements, row, status);
    editor.addEventListener('submit', async event => {
      event.preventDefault();
      const text = field.value.trim();
      if (text.length < min) {
        setStatus(status, `Write at least ${min} characters.`, 'error');
        return;
      }
      const data = new FormData();
      data.append('text', text);
      if (beta) data.append('beta', beta.box.checked ? '1' : '0');
      files.addRemoved(data);
      save.disabled = cancel.disabled = true;
      try {
        const problem = await sendMessage(path, 'PATCH', data, files.parts, () => path, message => setStatus(status, message));
        files.clear();
        if (problem) alert(problem);
        loadSuggestions();
      } catch (error) {
        setStatus(status, error.message, 'error');
        save.disabled = cancel.disabled = false;
      }
    });
    shown.hidden = true;
    attached.forEach(element => { element.hidden = true; });
    shown.after(editor);
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  }

  /** The replies under a suggestion: the developer's and everyone else's. */
  function renderThread(item) {
    const thread = document.createElement('div');
    thread.className = 'suggestion-thread';
    for (const reply of item.replies) {
      const message = document.createElement('div');
      message.className = 'suggestion-reply' + (reply.from_owner ? '' : ' is-visitor');
      const heading = document.createElement('div');
      heading.className = 'suggestion-reply-meta';
      const label = document.createElement('strong');
      if (reply.from_owner) label.textContent = 'Reply from the developer';
      else {
        label.textContent = reply.name || (reply.by_sender ? item.name : '') || 'Anonymous';
        label.classList.toggle('is-anonymous', label.textContent === 'Anonymous');
      }
      heading.append(label);
      const tags = [];
      if (reply.by_sender) tags.push('sent the suggestion');
      if (reply.mine) tags.push('you');
      if (tags.length) {
        const tag = document.createElement('span');
        tag.className = 'suggestion-reply-tag';
        tag.textContent = tags.join(' · ');
        heading.append(tag);
      }
      const time = document.createElement('time');
      time.dateTime = new Date(reply.created_at).toISOString();
      time.textContent = dateFormat.format(reply.created_at);
      heading.append(time);
      if (reply.edited_at) heading.append(editedMark(reply.edited_at));
      const text = formatted(reply.text, reply.from_owner);
      text.hidden = !reply.text;
      const tools = document.createElement('span');
      tools.className = 'suggestion-reply-tools';
      if (reply.id && (reply.mine || password)) {
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'suggestion-link';
        edit.textContent = 'Edit';
        edit.addEventListener('click', () => editMessage(text, reply, `/replies/${reply.id}`, 0));
        tools.append(edit);
      }
      if (password && reply.id) {
        const link = (text, question, query) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'suggestion-link';
          button.textContent = text;
          button.addEventListener('click', async () => {
            if (!confirm(question)) return;
            button.disabled = true;
            try {
              await request(`/replies/${reply.id}${query}`, { method: 'DELETE', admin: true });
              loadSuggestions();
            } catch (error) {
              alert(error.message);
              button.disabled = false;
            }
          });
          return button;
        };
        tools.append(link('Delete', 'Delete this reply?', ''));
        if (!reply.from_owner) {
          tools.append(link('Delete and ban', 'Delete everything this person sent (suggestions, replies and votes), and ban them from sending more?', '?ban=1'));
        }
      }
      if (tools.childNodes.length) heading.append(tools);
      message.append(heading, text);
      message.append(...renderAttachments(reply));
      thread.append(message);
    }
    return thread;
  }

  /** A box for writing a reply, the site owner's or anyone's. onClose() runs when it is cancelled. */
  function renderReplyEditor(item, onClose) {
    const editor = document.createElement('form');
    editor.className = 'suggestion-reply-editor';
    let nameInput = null;
    if (!password) {
      nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.className = 'suggestion-input';
      nameInput.maxLength = 32;
      nameInput.autocomplete = 'nickname';
      nameInput.placeholder = 'Name (optional)';
      nameInput.setAttribute('aria-label', 'Name (optional)');
      nameInput.value = localStorage.getItem(NAME_KEY) || '';
    }
    const field = document.createElement('textarea');
    field.rows = 3;
    field.maxLength = MAX_TEXT;
    field.placeholder = password ? 'Write a reply as the developer.' : 'Write a reply. Everyone can see it.';
    field.setAttribute('aria-label', 'Reply');
    const status = document.createElement('p');
    status.className = 'suggestion-status';
    status.setAttribute('role', 'status');
    const report = message => setStatus(status, message, message ? 'error' : undefined);
    const files = messageFiles(report);
    const row = document.createElement('div');
    row.className = 'suggestion-admin-actions';
    const send = document.createElement('button');
    send.type = 'submit';
    send.className = 'suggestion-button suggestion-button-primary';
    send.textContent = 'Send reply';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'suggestion-button';
    cancel.textContent = 'Cancel';
    cancel.addEventListener('click', () => { files.clear(); editor.remove(); onClose(); });
    row.append(send, cancel);
    editor.append(...(nameInput ? [nameInput] : []), field, ...files.elements, row, status);
    editor.addEventListener('submit', async event => {
      event.preventDefault();
      const text = field.value.trim();
      if (!text && !files.count) {
        setStatus(status, 'Write a reply or attach a file.', 'error');
        field.focus();
        return;
      }
      // The video is sent after the reply, which can't be empty until then.
      if (!text && files.parts.every(part => part.field === 'videos')) {
        setStatus(status, 'Write something to go with the video.', 'error');
        field.focus();
        return;
      }
      const data = new FormData();
      data.append('text', text);
      const name = nameInput ? nameInput.value.trim() : '';
      if (nameInput) data.append('name', name);
      send.disabled = cancel.disabled = true;
      try {
        const problem = await sendMessage(`/suggestions/${item.id}/replies`, 'POST', data, files.parts,
          sent => `/replies/${sent.id}`, message => setStatus(status, message));
        if (problem) alert(problem);
        if (nameInput) {
          if (name) localStorage.setItem(NAME_KEY, name);
          else localStorage.removeItem(NAME_KEY);
        }
        files.clear();
        loadSuggestions();
      } catch (error) {
        setStatus(status, error.message, 'error');
        send.disabled = cancel.disabled = false;
      }
    });
    return editor;
  }

  /**
   * The buttons under a suggestion for everyone who isn't managing: Reply, and Edit, Mark done and Delete for the one
   * who sent it.
   */
  function renderReplyButton(item, text) {
    const actions = document.createElement('div');
    actions.className = 'suggestion-admin-actions suggestion-reply-actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'suggestion-link';
    button.textContent = 'Reply';
    button.addEventListener('click', () => {
      const editor = renderReplyEditor(item, () => { actions.hidden = false; });
      actions.hidden = true;
      actions.after(editor);
      editor.querySelector('textarea').focus();
    });
    actions.append(button);
    if (item.mine) {
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'suggestion-link';
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => editMessage(text, item, `/suggestions/${item.id}`, MIN_TEXT));
      actions.append(edit);
      const ownAction = (label, question, options) => {
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'suggestion-link';
        link.textContent = label;
        link.addEventListener('click', async () => {
          if (!confirm(question)) return;
          link.disabled = true;
          try {
            await request(`/suggestions/${item.id}`, options);
            loadSuggestions();
          } catch (error) {
            alert(error.message);
            link.disabled = false;
          }
        });
        actions.append(link);
      };
      if (item.status !== 'done') {
        ownAction('Mark done', "Mark your suggestion as done? It moves to the Done tab, and you can't reopen it yourself.", {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'done' }),
        });
      }
      ownAction('Delete', "Delete your suggestion, with its files, replies and votes? You can't undo this.", { method: 'DELETE' });
    }
    return actions;
  }

  /** The site owner's menu for a suggestion's priority tag. */
  function renderPriorityPicker(item) {
    const picker = document.createElement('select');
    picker.className = 'suggestion-button suggestion-priority';
    picker.setAttribute('aria-label', `Priority of suggestion #${item.id}`);
    picker.append(new Option('No priority', ''),
      ...Object.entries(PRIORITIES).map(([value, label]) => new Option(`${label} priority`, value)));
    picker.value = item.priority ?? '';
    picker.addEventListener('change', async () => {
      picker.disabled = true;
      try {
        await request(`/suggestions/${item.id}`, {
          method: 'PATCH',
          admin: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ priority: picker.value || null }),
        });
        loadSuggestions();
      } catch (error) {
        alert(error.message);
        picker.value = item.priority ?? '';
        picker.disabled = false;
      }
    });
    return picker;
  }

  function renderAdminActions(item, li, text) {
    const actions = document.createElement('div');
    actions.className = 'suggestion-admin-actions';
    const button = (label, className, action) => {
      const element = document.createElement('button');
      element.type = 'button';
      element.className = `suggestion-button ${className}`;
      element.textContent = label;
      element.addEventListener('click', async () => {
        actions.querySelectorAll('button').forEach(b => { b.disabled = true; });
        try {
          await action();
        } catch (error) {
          alert(error.message);
        } finally {
          actions.querySelectorAll('button').forEach(b => { b.disabled = false; });
        }
      });
      return element;
    };
    const statusButton = (label, value) => button(label, '', async () => {
      await request(`/suggestions/${item.id}`, {
        method: 'PATCH',
        admin: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: value }),
      });
      loadSuggestions();
    });
    actions.append(
      button('Reply', '', async () => {
        const editor = renderReplyEditor(item, () => { actions.hidden = false; });
        actions.hidden = true;
        actions.after(editor);
        editor.querySelector('textarea').focus();
      }),
      button('Edit', '', async () => editMessage(text, item, `/suggestions/${item.id}`, MIN_TEXT)),
      item.status === 'open' ? statusButton('Mark TBD', 'tbd') : statusButton('Reopen', 'open'),
      ...(item.status === 'done' ? [] : [statusButton('Mark done', 'done')]),
      renderPriorityPicker(item),
      button('Delete', 'suggestion-button-danger', async () => {
        if (!confirm('Delete this suggestion?')) return;
        await request(`/suggestions/${item.id}`, { method: 'DELETE', admin: true });
        li.remove();
        loadSuggestions();
      }),
      button('Delete and ban', 'suggestion-button-danger', async () => {
        if (!confirm('Delete this suggestion and every other suggestion from the same sender, and ban them from sending more?')) return;
        await request(`/suggestions/${item.id}?ban=1`, { method: 'DELETE', admin: true });
        loadSuggestions();
      }),
    );
    return actions;
  }

  /* ---------- Announcement ---------- */

  let announcement; // { text, updated_at }, null when there's none, undefined until the server said

  async function saveAnnouncement(text) {
    await request('/announcement', {
      method: 'PATCH',
      admin: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    announcement = text ? { text, updated_at: Date.now() } : null;
    renderAnnouncement();
  }

  /** Shows the announcement above the form. The site owner gets Edit and Remove under it, or Add without one. */
  function renderAnnouncement() {
    announceButton.hidden = !password || announcement !== null;
    announcementBox.hidden = !announcement;
    announcementBox.replaceChildren();
    if (!announcement) return;
    const time = document.createElement('time');
    time.dateTime = new Date(announcement.updated_at).toISOString();
    time.textContent = dateFormat.format(announcement.updated_at);
    announcementBox.append(announcementLabel(time), formatted(announcement.text, true));
    if (!password) return;
    const row = document.createElement('div');
    row.className = 'suggestion-admin-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'suggestion-button';
    edit.textContent = 'Edit';
    edit.addEventListener('click', editAnnouncement);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'suggestion-button suggestion-button-danger';
    remove.textContent = 'Remove';
    remove.addEventListener('click', async () => {
      if (!confirm('Remove the announcement?')) return;
      remove.disabled = true;
      try {
        await saveAnnouncement('');
      } catch (error) {
        alert(error.message);
        remove.disabled = false;
      }
    });
    row.append(edit, remove);
    announcementBox.append(row);
  }

  function announcementLabel(...more) {
    const label = document.createElement('p');
    label.className = 'suggestion-announcement-label';
    label.append('Announcement', ...more);
    return label;
  }

  function editAnnouncement() {
    const editor = document.createElement('form');
    editor.className = 'suggestion-reply-editor';
    const field = document.createElement('textarea');
    field.rows = 4;
    field.maxLength = MAX_TEXT;
    field.required = true;
    field.value = announcement?.text ?? '';
    field.placeholder = 'Everyone sees this above the suggestion form.';
    field.setAttribute('aria-label', 'Announcement');
    const row = document.createElement('div');
    row.className = 'suggestion-admin-actions';
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'suggestion-button suggestion-button-primary';
    save.textContent = announcement ? 'Save' : 'Post';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'suggestion-button';
    cancel.textContent = 'Cancel';
    cancel.addEventListener('click', renderAnnouncement);
    const status = document.createElement('p');
    status.className = 'suggestion-status';
    status.setAttribute('role', 'status');
    row.append(save, cancel);
    editor.append(field, row, status);
    editor.addEventListener('submit', async event => {
      event.preventDefault();
      const text = field.value.trim();
      if (!text) {
        setStatus(status, 'Write something, or cancel.', 'error');
        return;
      }
      save.disabled = cancel.disabled = true;
      setStatus(status, 'Saving…');
      try {
        await saveAnnouncement(text);
      } catch (error) {
        setStatus(status, error.message, 'error');
        save.disabled = cancel.disabled = false;
      }
    });
    announceButton.hidden = true;
    announcementBox.hidden = false;
    announcementBox.replaceChildren(announcementLabel(), editor);
    field.focus();
  }
  announceButton.addEventListener('click', editAnnouncement);

  function renderCounts(counts) {
    const values = { open: counts.open, tbd: counts.tbd, done: counts.done, all: counts.open + counts.tbd + counts.done };
    browser.querySelectorAll('[data-count]').forEach(element => {
      element.textContent = values[element.dataset.count];
    });
    recentlyDone.hidden = !counts.recently_done;
    recentlyDone.textContent = `(${counts.recently_done} recently done)`;
  }

  /**
   * Shows only the suggestions with every word typed in the search box (in their text, replies or names), and says
   * so when none match. The list is always complete, so this needs no request.
   */
  function applySearch(loading = false) {
    const words = searchText.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const li of list.children) {
      const match = words.every(word => (li.dataset.search || '').includes(word));
      li.hidden = !match;
      if (match) shown++;
    }
    if (loading && !shown) {
      setStatus(listStatus, 'Loading suggestions…');
    } else if (!list.children.length) {
      const empty = { open: 'No open suggestions right now.', tbd: 'Nothing is waiting for a reply.', done: 'Nothing is marked done yet.', all: 'No suggestions yet. Be the first!' };
      setStatus(listStatus, empty[status]);
    } else if (!shown) {
      setStatus(listStatus, `No suggestions match "${searchText.trim()}".`);
    } else {
      setStatus(listStatus, '');
    }
  }

  /** Loads every suggestion in the tab, a page at a time, showing each page as it arrives. */
  async function loadSuggestions() {
    const id = ++loadId;
    setStatus(listStatus, 'Loading suggestions…');
    const seen = new Set();
    let cursor = null;
    let first = true;
    try {
      do {
        const query = new URLSearchParams({ status, sort });
        if (cursor) query.set('cursor', cursor);
        const page = await request(`/suggestions?${query}`, { admin: Boolean(password) }); // the owner also gets log names
        if (id !== loadId) return;
        // Top voted, Recently answered and Recently done page by position, so a change between pages can repeat one: it's shown once.
        const items = page.items.filter(item => !seen.has(item.id) && seen.add(item.id)).map(renderSuggestion);
        if (first) list.replaceChildren(...items);
        else list.append(...items);
        if (first && maxVideoBytes !== (page.max_video_bytes ?? 0)) {
          maxVideoBytes = page.max_video_bytes ?? 0;
          formFiles.refresh();
        }
        if (first) renderCounts(page.counts);
        // Not while it's being edited, or picking another tab would throw the text away.
        if (first && !announcementBox.querySelector('form')) {
          announcement = page.announcement;
          renderAnnouncement();
        }
        first = false;
        cursor = page.next;
        applySearch(Boolean(cursor));
        if (linkedId) showLinked();
      } while (cursor);
      if (linkedId) {
        setStatus(listStatus, `Suggestion #${linkedId} doesn't exist, or was deleted.`, 'error');
        listStatus.scrollIntoView({ block: 'center' });
        linkedId = null;
      }
    } catch (error) {
      if (id !== loadId) return;
      if (first) list.replaceChildren();
      setStatus(listStatus, error.message, 'error');
    }
  }

  /* ---------- Links to a suggestion ---------- */

  /** Scrolls to the linked suggestion and marks it, if the list has it already. */
  function showLinked() {
    const target = $(`suggestion-${linkedId}`);
    if (!target) return false;
    linkedId = null;
    if (target.hidden) searchField.value = searchText = '';
    applySearch(); // also clears what an earlier link said
    list.querySelector('.is-linked')?.classList.remove('is-linked');
    target.classList.add('is-linked');
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
    return true;
  }

  /** Opens the suggestion the address links to (#suggestion-123), in the All tab when the open one doesn't have it. */
  function openLinked() {
    linkedId = /^#suggestion-(\d+)$/.exec(location.hash)?.[1] ?? null;
    if (!linkedId || showLinked()) return;
    searchField.value = searchText = '';
    selectTab('all', true);
  }
  window.addEventListener('hashchange', openLinked);
  // Pressing the same link again doesn't change the address.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#suggestion-"]');
    if (link && link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey) openLinked();
  });

  searchField.addEventListener('input', () => {
    searchText = searchField.value;
    applySearch();
  });

  /** Uses the picked sorting, or Newest when the open tab doesn't have it. */
  function applySort() {
    // Recently done (by when each was marked done) only means something in the Done tab.
    for (const button of sortButtons) {
      if (button.dataset.sort === 'done') button.hidden = status !== 'done';
    }
    sort = sortButtons.some(button => !button.hidden && button.dataset.sort === pickedSort) ? pickedSort : 'new';
    sortButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sort === sort)));
  }

  /** [linked]: opened to find a linked suggestion. Picking a tab stops looking for one. */
  function selectTab(value, linked = false) {
    if (!linked) linkedId = null;
    status = value;
    tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.status === value)));
    applySort();
    loadSuggestions();
  }
  tabs.forEach(tab => tab.addEventListener('click', () => selectTab(tab.dataset.status)));
  sortButtons.forEach(button => button.addEventListener('click', () => {
    pickedSort = button.dataset.sort;
    localStorage.setItem(SORT_KEY, pickedSort);
    applySort();
    loadSuggestions();
  }));

  /* ---------- Managing ---------- */

  function showAdmin() {
    adminBar.hidden = !password;
    manage.hidden = Boolean(password);
  }

  function logOut() {
    password = null;
    localStorage.removeItem(ADMIN_KEY);
    showAdmin();
    renderAnnouncement(); // also closes its editor
    loadSuggestions(); // log names and the owner's buttons go; the sender's Reply button may come back
  }

  login.addEventListener('submit', async event => {
    event.preventDefault();
    const field = login.querySelector('input[type="password"]');
    password = field.value;
    setStatus(loginStatus, 'Checking…');
    try {
      await request('/admin', { admin: true });
      localStorage.setItem(ADMIN_KEY, password);
      field.value = '';
      setStatus(loginStatus, '');
      manage.open = false;
      showAdmin();
      loadSuggestions();
    } catch (error) {
      setStatus(loginStatus, error.message, 'error');
    }
  });
  $('suggestion-logout').addEventListener('click', logOut);

  if (!/^https?:\/\//.test(api)) {
    setStatus(listStatus, "Suggestions aren't set up yet.", 'error');
    submitButton.disabled = true;
    return;
  }
  showAdmin();
  if (/^#suggestion-\d+$/.test(location.hash)) {
    openLinked();
  } else {
    applySort();
    loadSuggestions();
  }
})();
