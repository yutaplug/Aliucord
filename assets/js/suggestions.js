/* Suggestions section: sends suggestions to the API in _worker/ and lists them. */
(() => {
  const form = document.getElementById('suggestion-form');
  const browser = document.getElementById('suggestion-browser');
  if (!form || !browser) return;

  const api = (form.dataset.api || '').replace(/\/+$/, '');
  const MAX_IMAGES = 3;
  const MAX_BYTES = 1_500_000;
  const MAX_TEXT = 2000;
  const MIN_TEXT = 5;
  const ADMIN_KEY = 'suggestions-admin';

  const $ = id => document.getElementById(id);
  const textField = $('suggestion-text');
  const counter = $('suggestion-count');
  const fileInput = $('suggestion-images');
  const previews = $('suggestion-previews');
  const formStatus = $('suggestion-form-status');
  const submitButton = form.querySelector('button[type="submit"]');
  const list = $('suggestion-list');
  const listStatus = $('suggestion-list-status');
  const moreButton = $('suggestion-more');
  const tabs = [...browser.querySelectorAll('.suggestion-tabs button')];
  const adminBar = $('suggestion-admin-bar');
  const manage = $('suggestion-manage');
  const login = $('suggestion-login');
  const loginStatus = $('suggestion-login-status');

  let password = localStorage.getItem(ADMIN_KEY);
  let status = 'open';
  let next = null;
  let loadId = 0;
  const attached = []; // { blob, url }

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

  function updateCounter() {
    counter.textContent = `${textField.value.length} / ${MAX_TEXT}`;
  }
  textField.addEventListener('input', updateCounter);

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

  function renderPreviews() {
    previews.replaceChildren(...attached.map((image, index) => {
      const item = document.createElement('li');
      const img = document.createElement('img');
      img.src = image.url;
      img.alt = `Screenshot ${index + 1}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'suggestion-remove';
      remove.setAttribute('aria-label', `Remove screenshot ${index + 1}`);
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        URL.revokeObjectURL(image.url);
        attached.splice(index, 1);
        renderPreviews();
      });
      item.append(img, remove);
      return item;
    }));
    fileInput.disabled = attached.length >= MAX_IMAGES;
    fileInput.labels[0]?.classList.toggle('is-disabled', fileInput.disabled);
  }

  fileInput.addEventListener('change', async () => {
    const files = [...fileInput.files];
    fileInput.value = '';
    const room = MAX_IMAGES - attached.length;
    if (files.length > room) setStatus(formStatus, `You can add up to ${MAX_IMAGES} screenshots.`, 'error');
    else setStatus(formStatus, '');
    for (const file of files.slice(0, room)) {
      if (!file.type.startsWith('image/')) {
        setStatus(formStatus, `${file.name} isn't an image.`, 'error');
        continue;
      }
      try {
        const blob = await prepareImage(file);
        attached.push({ blob, url: URL.createObjectURL(blob) });
      } catch {
        setStatus(formStatus, `Couldn't add ${file.name}. Try a PNG or JPEG screenshot.`, 'error');
      }
    }
    renderPreviews();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = textField.value.trim();
    if (text.length < MIN_TEXT) {
      setStatus(formStatus, `Write at least ${MIN_TEXT} characters.`, 'error');
      textField.focus();
      return;
    }
    const data = new FormData();
    data.append('text', text);
    data.append('website', form.elements.website.value);
    attached.forEach((image, index) => {
      data.append('images', image.blob, `screenshot-${index + 1}.${image.blob.type.split('/')[1]}`);
    });

    submitButton.disabled = true;
    setStatus(formStatus, 'Sending…');
    try {
      await request('/suggestions', { method: 'POST', body: data });
      textField.value = '';
      updateCounter();
      attached.splice(0).forEach(image => URL.revokeObjectURL(image.url));
      renderPreviews();
      setStatus(formStatus, 'Thanks! Your suggestion was sent.', 'success');
      selectTab('open');
    } catch (error) {
      setStatus(formStatus, error.message, 'error');
    } finally {
      submitButton.disabled = false;
    }
  });

  /* ---------- Listing ---------- */

  const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

  function renderSuggestion(item) {
    const li = document.createElement('li');
    li.className = 'suggestion';
    li.dataset.id = item.id;

    const meta = document.createElement('div');
    meta.className = 'suggestion-meta';
    const badge = document.createElement('span');
    badge.className = `status-badge status-${item.status}`;
    badge.textContent = item.status === 'done' ? 'Done' : 'Open';
    const time = document.createElement('time');
    time.dateTime = new Date(item.created_at).toISOString();
    time.textContent = dateFormat.format(item.created_at);
    meta.append(badge, time);
    if (item.status === 'done' && item.done_at) {
      const done = document.createElement('span');
      done.textContent = `· done ${dateFormat.format(item.done_at)}`;
      meta.append(done);
    }

    const text = document.createElement('p');
    text.className = 'suggestion-text';
    text.textContent = item.text;
    li.append(meta, text);

    if (item.images.length) {
      const images = document.createElement('div');
      images.className = 'suggestion-images';
      item.images.forEach((id, index) => {
        const link = document.createElement('a');
        link.href = `${api}/images/${id}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const img = document.createElement('img');
        img.src = link.href;
        img.alt = `Screenshot ${index + 1}`;
        img.loading = 'lazy';
        link.append(img);
        images.append(link);
      });
      li.append(images);
    }

    if (password) li.append(renderAdminActions(item, li));
    return li;
  }

  function renderAdminActions(item, li) {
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
    const nextStatus = item.status === 'done' ? 'open' : 'done';
    actions.append(
      button(nextStatus === 'done' ? 'Mark done' : 'Reopen', '', async () => {
        await request(`/suggestions/${item.id}`, {
          method: 'PATCH',
          admin: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: nextStatus }),
        });
        loadSuggestions();
      }),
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

  function renderCounts(counts) {
    const values = { open: counts.open, done: counts.done, all: counts.open + counts.done };
    browser.querySelectorAll('[data-count]').forEach(element => {
      element.textContent = values[element.dataset.count];
    });
  }

  async function loadSuggestions(append = false) {
    const id = ++loadId;
    if (!append) {
      next = null;
      moreButton.hidden = true;
      setStatus(listStatus, 'Loading suggestions…');
    }
    moreButton.disabled = true;
    try {
      const query = new URLSearchParams({ status });
      if (append && next) query.set('before', next);
      const page = await request(`/suggestions?${query}`);
      if (id !== loadId) return;
      const items = page.items.map(renderSuggestion);
      if (append) list.append(...items);
      else list.replaceChildren(...items);
      next = page.next;
      moreButton.hidden = !next;
      renderCounts(page.counts);
      const empty = { open: 'No open suggestions right now.', done: 'Nothing is marked done yet.', all: 'No suggestions yet. Be the first!' };
      setStatus(listStatus, list.children.length ? '' : empty[status]);
    } catch (error) {
      if (id !== loadId) return;
      if (!append) list.replaceChildren();
      setStatus(listStatus, error.message, 'error');
    } finally {
      moreButton.disabled = false;
    }
  }

  function selectTab(value) {
    status = value;
    tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.status === value)));
    loadSuggestions();
  }
  tabs.forEach(tab => tab.addEventListener('click', () => selectTab(tab.dataset.status)));
  moreButton.addEventListener('click', () => loadSuggestions(true));

  /* ---------- Managing ---------- */

  function showAdmin() {
    adminBar.hidden = !password;
    manage.hidden = Boolean(password);
  }

  function logOut() {
    password = null;
    localStorage.removeItem(ADMIN_KEY);
    showAdmin();
    list.querySelectorAll('.suggestion-admin-actions').forEach(actions => actions.remove());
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
  loadSuggestions();
})();
