/* The theme maker page. The theme is kept as the object that's saved to the file. */
(() => {
  const DRAFT = 'theme-maker';
  const LINKS = /^https:\/\/(www\.)?(cdn\.discordapp\.com|media\.discordapp\.net|github\.com|raw\.githubusercontent\.com|gitlab\.com|i\.imgur\.com|i\.ibb\.co)\//;
  const SECTIONS = { simple_colors: 'simple colors', colors: 'colors', drawable_tints: 'drawable tints' };
  const TRANSPARENCY = {
    none: 'The picture doesn\'t show anywhere.',
    chat: 'The picture is behind the messages.',
    settings: 'The picture is behind the messages and the settings pages. GIFs only show in the chat.',
    full: 'The picture is behind the whole app. Your colors have to be see-through, or they cover it.',
  };
  const DEFAULT_OVERLAY = 150;

  const $ = id => document.getElementById(id);
  const partOf = Object.fromEntries(PARTS.map(entry => [entry.id, entry]));
  const phone = $('phone');

  const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const newTheme = () => ({ manifest: { name: 'My theme', author: '', version: '1.0.0' } });
  let theme = newTheme();
  let mode = 'dark';
  let screen = 'servers';
  let transparency = 'chat';
  let localPicture = null; // Only for the preview: a theme can't have a file from this device.
  let selected = null; // { part, section, name }
  let past = [];
  let future = [];
  let lastEdit = { key: '', time: 0 };

  // ---- Colors ----

  const toHex = color => `#${(color >>> 0).toString(16).padStart(8, '0').toUpperCase()}`;
  const toCss = color => `rgba(${color >>> 16 & 255}, ${color >>> 8 & 255}, ${color & 255}, ${(color >>> 24) / 255})`;
  const ownColor = (section, name) => (isObject(theme[section]) && Object.hasOwn(theme[section], name) ? theme[section][name] : undefined);

  function currentColor() {
    const own = Engine.parse(ownColor(selected.section, selected.name));
    if (own !== null) return own;
    if (selected.part) return Engine.paint(selected.part, Engine.resolve(theme, mode));
    return Engine.colors.get(selected.name) ?? 0xff808080;
  }

  // ---- Changes ----

  /* Changes the theme. Changes with the same key right after each other, like moving a slider, are one undo step; an empty key always starts a new one. */
  function edit(key, change) {
    const before = JSON.stringify(theme);
    change();
    if (JSON.stringify(theme) === before) return;
    const now = Date.now();
    if (!key || key !== lastEdit.key || now - lastEdit.time > 1000) past = [...past.slice(-99), before];
    lastEdit = { key, time: now };
    future = [];
    refresh();
  }
  function setColor(section, name, color) {
    edit(`${section}.${name}`, () => {
      if (!isObject(theme[section])) theme[section] = {};
      theme[section][name] = color | 0; // Themer only reads signed numbers.
    });
  }
  function removeColor(section, name) {
    edit('', () => {
      delete theme[section][name];
      if (!Object.keys(theme[section]).length) delete theme[section];
    });
  }
  function travel(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(theme));
    theme = JSON.parse(from.pop());
    lastEdit = { key: '', time: 0 };
    refresh();
  }

  function keepDraft() {
    try { localStorage.setItem(DRAFT, JSON.stringify({ theme, mode, transparency })); } catch { /* Storage is off or full. */ }
  }
  function readDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT));
      if (!isObject(draft?.theme)) return;
      theme = readTheme(draft.theme);
      if (draft.mode === 'light') mode = 'light';
      if (Object.hasOwn(TRANSPARENCY, draft.transparency)) transparency = draft.transparency;
    } catch { /* A broken draft: start with an empty theme. */ }
  }

  // ---- Theme files ----

  /* Themes from before Themer had sections kept everything in one list. */
  function fromOldFormat(old) {
    const made = { manifest: {}, background: {}, fonts: {}, simple_colors: {}, colors: {}, drawable_tints: {} };
    const moved = {
      background_url: ['background', 'url'], background_transparency: ['background', 'overlay_alpha'], font: ['fonts', '*'],
      simple_accent_color: ['simple_colors', 'accent'], simple_bg_color: ['simple_colors', 'background'],
      simple_bg_secondary_color: ['simple_colors', 'background_secondary'], mention_highlight: ['simple_colors', 'mention_highlight'],
      active_channel_color: ['simple_colors', 'active_channel'], statusbar_color: ['simple_colors', 'statusbar'],
      input_background_color: ['simple_colors', 'input_background'],
    };
    Object.entries(old).forEach(([key, value]) => {
      if (['author', 'version', 'name', 'license', 'updater'].includes(key)) made.manifest[key] = value;
      else if (Object.hasOwn(moved, key)) made[moved[key][0]][moved[key][1]] = value;
      else if (key.startsWith('color_')) made.colors[key.slice(6)] = value;
      else if (key.startsWith('drawablecolor_')) made.drawable_tints[key.slice(14)] = value;
      else if (key.startsWith('font_')) made.fonts[key.slice(5)] = value;
    });
    return made;
  }
  function readTheme(data) {
    if (!isObject(data)) throw new Error('not a theme');
    const known = ['manifest', 'background', 'fonts', 'raws', 'simple_colors', 'colors', 'drawable_tints', 'icons'];
    const read = known.some(key => isObject(data[key])) ? { ...data } : fromOldFormat(data);
    known.forEach(key => { if (key in read && (!isObject(read[key]) || !Object.keys(read[key]).length)) delete read[key]; });
    read.manifest = { ...newTheme().manifest, ...read.manifest };
    return read;
  }

  /* The file's text. The plugin reads simple colors in order, so the ones for a single thing come last and win. */
  function fileText() {
    const { manifest, background, fonts, raws, simple_colors: simple, ...rest } = theme;
    const file = { manifest: { ...manifest } };
    if (!file.manifest.author) delete file.manifest.author;
    if (background?.url) file.background = background;
    if (fonts) file.fonts = fonts;
    if (raws) file.raws = raws;
    if (simple) file.simple_colors = sortedSimple(simple);
    return `${JSON.stringify({ ...file, ...rest }, null, 4)}\n`;
  }
  function sortedSimple(simple) {
    const order = Object.keys(Engine.SIMPLE);
    return Object.fromEntries(Object.entries(simple).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b)));
  }

  const say = (text, bad = false) => {
    $('status').textContent = text;
    $('status').className = text ? (bad ? 'error' : 'good') : '';
  };
  function save() {
    const name = (String(theme.manifest.name).replace(/[/\\:*?"<>|\u0000-\u001f]/g, '').trim() || 'My theme').slice(0, 80);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([fileText()], { type: 'application/json' }));
    link.download = `${name}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    say(`Saved ${name}.json to your downloads.${localPicture ? ' The picture from your device isn\'t in it.' : ''}`);
  }
  async function copy(text, done) {
    try {
      await navigator.clipboard.writeText(text);
      say(done);
    } catch { say('Your browser didn\'t allow copying.', true); }
  }
  async function openTheme(file) {
    if (!file) return;
    try {
      if (file.size > 2_000_000) throw new Error('too big');
      const read = readTheme(JSON.parse((await file.text()).replace(/^\uFEFF/, '')));
      edit('', () => { theme = read; });
      setPicture(null);
      say(`Opened ${read.manifest.name}.`);
    } catch { say('This file isn\'t an Aliucord theme.', true); }
  }

  // ---- The app ----

  function drawScreen() {
    const { html, panel = '' } = SCREENS.find(entry => entry.id === screen);
    const content = `${wallpaper}${html}`;
    phone.innerHTML = `${wallpaper}${block('statusbar', '<span>12:30</span><span>▲ ▮</span>')}
      <div class="screen screen-${screen} ${panel ? `p-${panel}` : ''}" ${panel ? `data-part="${panel}"` : ''}>${content}</div>`;
    phone.dataset.screen = screen;
    const list = [...new Set([...phone.querySelectorAll('[data-part]')].map(element => element.dataset.part))];
    $('parts').replaceChildren(...list.map(id => {
      const button = listButton(partOf[id].label, '');
      button.dataset.id = id;
      button.addEventListener('click', () => selectPart(id));
      return button;
    }));
  }

  function select(next) {
    selected = next;
    $('names-part').open = false;
    refresh();
  }
  function selectPart(id, behind = []) {
    const names = Engine.namesFor(partOf[id], theme, mode, PARTS);
    // A name the theme already uses for this part comes first, so a second click changes the same one.
    const best = names.find(entry => ownColor(entry.section, entry.name) !== undefined) || names[0];
    if (!best) return;
    select({ part: partOf[id], section: best.section, name: best.name, behind });
  }
  phone.addEventListener('click', event => {
    const stack = [];
    for (let at = event.target.closest('[data-part]'); at; at = at.parentElement.closest('[data-part]')) {
      if (!stack.includes(at.dataset.part)) stack.push(at.dataset.part);
    }
    if (stack.length) selectPart(stack[0], stack);
  });

  // The part under the pointer gets an outline: only the innermost one, unlike with :hover.
  let hovered;
  phone.addEventListener('pointerover', event => {
    hovered?.classList.remove('hovered');
    hovered = event.target.closest('[data-part]');
    hovered?.classList.add('hovered');
    phone.title = hovered ? partOf[hovered.dataset.part].label : '';
  });
  phone.addEventListener('pointerleave', () => hovered?.classList.remove('hovered'));

  // ---- Lists ----

  function listButton(label, code, color) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'list-item';
    const swatch = document.createElement('i');
    swatch.className = 'swatch';
    if (color !== undefined) swatch.style.setProperty('--swatch', color === null ? 'transparent' : toCss(color));
    const text = document.createElement('span');
    text.append(label);
    if (code) {
      const name = document.createElement('code');
      name.textContent = code;
      text.append(name);
    }
    button.append(swatch, text);
    return button;
  }
  const isSelected = (section, name) => String(selected?.section === section && selected.name === name);

  function showSimple() {
    $('simple').replaceChildren(...Object.entries(Engine.SIMPLE).map(([name, text]) => {
      const color = ownColor('simple_colors', name);
      const button = listButton(text, name, color === undefined ? null : Engine.parse(color));
      button.setAttribute('aria-pressed', isSelected('simple_colors', name));
      button.addEventListener('click', () => select({ section: 'simple_colors', name }));
      return button;
    }));
  }
  function showUsed() {
    const rows = Object.keys(SECTIONS).flatMap(section => Object.entries(theme[section] || {}).map(([name, value]) => {
      const row = document.createElement('div');
      row.className = 'used-row';
      const color = Engine.parse(value);
      const open = listButton(color === null ? `${value}, which isn't shown here` : toHex(color), name, color);
      open.setAttribute('aria-pressed', isSelected(section, name));
      open.addEventListener('click', () => select({ section, name }));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button small';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${name}`);
      remove.addEventListener('click', () => removeColor(section, name));
      row.append(open, remove);
      return row;
    }));
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'No colors yet.';
      rows.push(empty);
    }
    $('used').replaceChildren(...rows);
  }
  function showFound() {
    const words = $('find').value.toLowerCase().trim().split(/[\s_]+/).filter(Boolean);
    const names = words.length ? [...Engine.colors.keys()].filter(name => words.every(word => name.includes(word))) : [];
    const rows = names.slice(0, 40).map(name => {
      const button = listButton('', name, Engine.parse(ownColor('colors', name)) ?? Engine.colors.get(name));
      button.setAttribute('aria-pressed', isSelected('colors', name));
      button.addEventListener('click', () => select({ section: 'colors', name }));
      return button;
    });
    if (words.length && (names.length > 40 || !names.length)) {
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = names.length ? `And ${names.length - 40} more. Type more of the name.` : 'Nothing found.';
      rows.push(note);
    }
    $('found').replaceChildren(...rows);
  }

  // ---- The color editor ----

  function showEditor() {
    $('editor-body').hidden = !selected;
    $('editor-empty').hidden = Boolean(selected);
    if (!selected) return;
    const { part: chosen, section, name, behind = [] } = selected;
    $('editor-title').textContent = chosen ? chosen.label : 'Color';
    $('behind').replaceChildren(...(behind.length > 1 ? behind.map(id => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = partOf[id].label;
      button.setAttribute('aria-pressed', String(id === chosen?.id));
      button.addEventListener('click', () => selectPart(id, behind));
      return button;
    }) : []));
    $('name').textContent = name;
    $('name-place').textContent = `In ${SECTIONS[section]}${ownColor(section, name) === undefined ? '' : ', changed by your theme'}`;

    const color = currentColor();
    $('color').value = `#${(color & 0xffffff).toString(16).padStart(6, '0')}`;
    if (document.activeElement !== $('hex')) $('hex').value = toHex(color);
    $('hex').setAttribute('aria-invalid', 'false');
    $('opacity').value = color >>> 24;
    $('opacity-value').textContent = `${Math.round((color >>> 24) / 2.55)}%`;
    $('reset').disabled = ownColor(section, name) === undefined;

    const changes = Engine.changedBy({ section, name }, theme, mode, PARTS);
    const others = changes.filter(id => id !== chosen?.id).map(id => partOf[id].label);
    if (others.length) $('changes').textContent = `${chosen ? 'Also changes' : 'Changes'}: ${others.join(', ')}`;
    else $('changes').textContent = chosen ? '' : 'Changes nothing that\'s shown here.';
    phone.querySelectorAll('.same').forEach(element => element.classList.remove('same'));
    changes.forEach(id => phone.querySelectorAll(`[data-part="${id}"]`).forEach(element => element.classList.add('same')));
    phone.classList.toggle('show-same', changes.length > 0);

    let note = '';
    if (chosen && !changes.includes(chosen.id)) note = `Another color in your theme wins over ${name} here.`;
    const written = ownColor(section, name);
    if (written !== undefined && Engine.parse(written) === null) note = `It's set to ${written}, which this page can't show.`;
    $('editor-note').textContent = note;
    $('editor-note').hidden = !note;

    const names = chosen ? Engine.namesFor(chosen, theme, mode, PARTS) : [];
    $('names-part').hidden = names.length < 2;
    $('names').replaceChildren(...names.map(entry => {
      const others = entry.changes.length - 1;
      const button = listButton(others ? `Changes ${others} other ${others === 1 ? 'part' : 'parts'}` : 'Changes only this', entry.name,
        Engine.parse(ownColor(entry.section, entry.name)));
      button.setAttribute('aria-pressed', isSelected(entry.section, entry.name));
      button.addEventListener('click', () => {
        selected = { ...selected, section: entry.section, name: entry.name };
        refresh();
      });
      return button;
    }));
  }

  $('color').addEventListener('input', () => {
    // Something invisible would stay invisible.
    const opacity = currentColor() >>> 24 || 255;
    setColor(selected.section, selected.name, opacity << 24 | parseInt($('color').value.slice(1), 16));
  });
  $('opacity').addEventListener('input', () => {
    setColor(selected.section, selected.name, Number($('opacity').value) << 24 | (currentColor() & 0xffffff));
  });
  $('hex').addEventListener('input', () => {
    const color = Engine.parse(`#${$('hex').value.trim().replace(/^#/, '')}`);
    $('hex').setAttribute('aria-invalid', String(color === null));
    if (color !== null) setColor(selected.section, selected.name, color);
  });
  $('hex').addEventListener('blur', showEditor);
  $('reset').addEventListener('click', () => removeColor(selected.section, selected.name));
  $('copy-name').addEventListener('click', event => {
    const button = event.currentTarget;
    navigator.clipboard?.writeText(selected.name).then(() => {
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy'; }, 1500);
    }, () => {});
  });

  // ---- Background ----

  const background = () => (isObject(theme.background) ? theme.background : {});
  const within = (value, low, high, otherwise) => (typeof value === 'number' && value >= low && value <= high ? value : otherwise);

  function setPicture(file) {
    if (localPicture) URL.revokeObjectURL(localPicture.address);
    localPicture = file ? { address: URL.createObjectURL(file), gif: file.type === 'image/gif' } : null;
    if (!file) $('background-file').value = '';
    showBackground();
  }
  function setBackground(name, value) {
    edit(`background.${name}`, () => {
      const next = { ...background(), [name]: value };
      if (value === '') delete next[name];
      if (Object.keys(next).length) theme.background = next;
      else delete theme.background;
    });
  }

  let failed = ''; // The last link that didn't load
  function showBackground() {
    const { url = '', overlay_alpha: overlay, blur_radius: radius } = background();
    const linked = typeof url === 'string' && LINKS.test(url);
    const address = localPicture?.address || (linked ? url : '');
    const gif = localPicture ? localPicture.gif : /\.gif$/i.test(String(url).split('?')[0]);
    const dark = within(overlay, 0, 255, DEFAULT_OVERLAY);
    const blur = within(radius, 0, 25, 0);

    if (document.activeElement !== $('background-url')) $('background-url').value = url;
    $('overlay').value = dark;
    $('overlay-value').textContent = `${Math.round(dark / 2.55)}%`;
    $('blur').value = blur;
    $('blur-value').textContent = blur;
    $('blur').disabled = gif;
    $('background-remove').disabled = !url && !localPicture;

    let note = '';
    if (localPicture) note = 'This picture is only for the preview. To have it in the theme, upload it to i.imgur.com or GitHub and add its link above, or pick it in Themes\' own editor on your phone.';
    else if (url && String(url).startsWith('file://')) note = 'This is a file on your phone, so it can\'t be shown here.';
    else if (url && !linked) note = 'Themes only loads https links from github.com, raw.githubusercontent.com, gitlab.com, i.imgur.com, i.ibb.co and Discord.';
    else if (url && failed === url) note = 'The picture didn\'t load here. Check that the link opens the picture itself. Old Discord links don\'t load in a browser, but Themes renews them.';
    $('background-note').textContent = note;

    // 255 turns the picture off
    const shown = address && dark !== 255 && transparency !== 'none';
    const place = !shown ? 'none' : (transparency === 'settings' && screen === 'settings' && gif ? 'none' : transparency);
    phone.dataset.picture = place;
    phone.style.setProperty('--picture', address ? `url("${CSS.escape(address)}")` : 'none');
    phone.style.setProperty('--darkness', dark / 255);
    phone.style.setProperty('--blur', `${gif ? 0 : blur}px`);
    if (linked && !localPicture && failed !== url && checked !== url) check(url);

    document.querySelectorAll('[data-transparency]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.transparency === transparency)));
    $('transparency-note').textContent = TRANSPARENCY[transparency];
    $('see-through').hidden = transparency !== 'full';
  }
  let checked = '';
  function check(url) {
    checked = url;
    const image = new Image();
    image.addEventListener('error', () => { if (background().url === url) { failed = url; showBackground(); } });
    image.src = url;
  }

  $('background-url').addEventListener('input', () => {
    if (localPicture) setPicture(null);
    setBackground('url', $('background-url').value.trim());
  });
  $('background-file').addEventListener('change', () => { if ($('background-file').files[0]) setPicture($('background-file').files[0]); });
  $('background-remove').addEventListener('click', () => {
    setPicture(null);
    edit('', () => { delete theme.background; });
  });
  $('overlay').addEventListener('input', () => setBackground('overlay_alpha', Number($('overlay').value)));
  $('blur').addEventListener('input', () => setBackground('blur_radius', Number($('blur').value)));
  $('transparency').addEventListener('click', event => {
    const next = event.target.closest('button')?.dataset.transparency;
    if (!next) return;
    transparency = next;
    showBackground();
    keepDraft();
  });
  $('see-through').addEventListener('click', () => edit('', () => {
    theme.simple_colors = { ...theme.simple_colors, background: 0, background_secondary: 0x25000000 };
  }));

  // ---- Everything together ----

  function refresh() {
    if (theme.simple_colors) theme.simple_colors = sortedSimple(theme.simple_colors);
    const state = Engine.resolve(theme, mode);
    PARTS.forEach(entry => phone.style.setProperty(`--p-${entry.id}`, toCss(Engine.paint(entry, state))));
    phone.dataset.mode = mode;
    [...$('parts').children].forEach(button => {
      button.querySelector('.swatch').style.setProperty('--swatch', `var(--p-${button.dataset.id})`);
      button.style.setProperty(`--p-${button.dataset.id}`, phone.style.getPropertyValue(`--p-${button.dataset.id}`));
      button.setAttribute('aria-pressed', String(selected?.part?.id === button.dataset.id));
    });
    document.querySelectorAll('[data-screen-button]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.screenButton === screen)));
    document.querySelectorAll('[data-mode]').forEach(button => { if (button !== phone) button.setAttribute('aria-pressed', String(button.dataset.mode === mode)); });
    [['theme-name', 'name'], ['theme-author', 'author'], ['theme-version', 'version']].forEach(([id, key]) => {
      if (document.activeElement !== $(id)) $(id).value = theme.manifest[key] ?? '';
    });
    $('undo').disabled = !past.length;
    $('redo').disabled = !future.length;
    showBackground();
    showEditor();
    showSimple();
    showUsed();
    showFound();
    keepDraft();
  }

  const rules = document.createElement('style');
  rules.textContent = PARTS.map(entry => `.p-${entry.id} { ${entry.property}: var(--p-${entry.id}); }`).join('\n');
  document.head.append(rules);

  SCREENS.forEach(({ id, label }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.dataset.screenButton = id;
    button.addEventListener('click', () => {
      screen = id;
      drawScreen();
      refresh();
    });
    $('screens').append(button);
  });
  $('modes').addEventListener('click', event => {
    const next = event.target.closest('button')?.dataset.mode;
    if (!next || next === mode) return;
    mode = next;
    // The names are other ones in the other theme.
    if (selected?.part) selectPart(selected.part.id, selected.behind);
    else refresh();
  });
  [['theme-name', 'name'], ['theme-author', 'author'], ['theme-version', 'version']].forEach(([id, key]) => {
    $(id).addEventListener('input', () => edit(`manifest.${key}`, () => { theme.manifest[key] = $(id).value; }));
  });
  $('undo').addEventListener('click', () => travel(past, future));
  $('redo').addEventListener('click', () => travel(future, past));
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.target.matches('input:not([type="range"]):not([type="color"])')) return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    event.preventDefault();
    if (key === 'y' || event.shiftKey) travel(future, past);
    else travel(past, future);
  });
  $('find').addEventListener('input', showFound);
  $('save').addEventListener('click', save);
  $('copy').addEventListener('click', () => copy(fileText(), 'Copied the theme.'));
  $('open').addEventListener('click', () => $('open-file').click());
  $('open-file').addEventListener('change', () => {
    openTheme($('open-file').files[0]);
    $('open-file').value = '';
  });
  $('clear').addEventListener('click', () => {
    edit('', () => { theme = newTheme(); });
    setPicture(null);
    selected = null;
    $('editor-title').textContent = 'Click something in the app';
    phone.classList.remove('show-same');
    refresh();
    say('Started over. Undo brings your theme back.');
  });

  readDraft();
  drawScreen();
  refresh();
})();
