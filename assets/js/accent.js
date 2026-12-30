/* The accent color, picked at the top right of the page and remembered in the visitor's browser.
   Loaded without "defer", so the page never shows in purple first. */
(() => {
  const KEY = 'accent-color';
  const DEFAULT = '#7c4dff';
  const PRESETS = [
    ['Purple', DEFAULT], ['Blue', '#3b82f6'], ['Teal', '#14b8a6'], ['Green', '#22c55e'],
    ['Yellow', '#eab308'], ['Orange', '#f97316'], ['Red', '#ef4444'], ['Pink', '#ec4899'],
  ];
  const root = document.documentElement;

  const toRgb = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));

  function toHsl(hex) {
    const [r, g, b] = toRgb(hex).map(part => part / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const range = max - min;
    const light = (max + min) / 2;
    if (!range) return [0, 0, light];
    let hue;
    if (max === r) hue = ((g - b) / range + 6) % 6;
    else if (max === g) hue = (b - r) / range + 2;
    else hue = (r - g) / range + 4;
    return [hue * 60, range / (1 - Math.abs(2 * light - 1)), light];
  }

  function fromHsl(hue, saturation, light) {
    const reach = saturation * Math.min(light, 1 - light);
    const part = offset => {
      const place = (offset + hue / 30) % 12;
      return Math.round(255 * (light - reach * Math.max(-1, Math.min(place - 3, 9 - place, 1))));
    };
    return `#${[part(0), part(8), part(4)].map(value => value.toString(16).padStart(2, '0')).join('')}`;
  }

  function brightness(hex) {
    const [r, g, b] = toRgb(hex).map(part => part / 255).map(part => part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(one, other) {
    const [dark, bright] = [brightness(one), brightness(other)].sort((a, b) => a - b);
    return (bright + 0.05) / (dark + 0.05);
  }

  /* Every color custom.css needs, made from the picked one: text stays readable whatever was picked. */
  function shades(hex) {
    const [hue, saturation, picked] = toHsl(hex);
    let light = picked;
    while (light < 0.95 && contrast(fromHsl(hue, saturation, light), '#1d2231') < 7) light += 0.01;
    const accent = fromHsl(hue, saturation, light);
    const lighter = amount => fromHsl(hue, saturation, light + (1 - light) * amount);
    let strong = Math.max(picked, 0.4);
    while (strong > 0.1 && contrast(fromHsl(hue, saturation, strong), '#ffffff') < 4.7) strong -= 0.01;
    const tint = (amount, level) => fromHsl(hue, amount * Math.min(1, saturation / 0.6), level);
    return {
      '--accent': accent,
      '--accent-rgb': toRgb(accent).join(', '),
      '--accent-hover': lighter(0.5),
      '--accent-text': lighter(0.45),
      '--accent-bright': lighter(0.78),
      '--accent-strong': fromHsl(hue, saturation, strong),
      '--accent-strong-hover': fromHsl(hue, saturation, strong + 0.04),
      '--accent-strong-border': fromHsl(hue, saturation, strong + 0.08),
      '--tint-glow': tint(0.33, 0.14),
      '--tint-card': tint(0.35, 0.17),
      '--tint-code': tint(0.23, 0.165),
      '--tint-hover': tint(0.29, 0.19),
      '--tint-active': tint(0.32, 0.235),
      '--tint-mark': tint(0.35, 0.35),
      '--tint-border': tint(0.23, 0.43),
    };
  }

  // assets/favicon.svg, in two shades of the accent color.
  function logo(strong, light) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="${light}" d="M15.672,16.224c-1.333,3.194 -6.808,2.414 -6.808,-0.36l0,-7.961c0,-2.87 5.403,-3.53 7.048,-0.648l4.995,-1.921c-1.945,-4.119 -5.536,-5.319 -8.513,-5.319c-4.851,0 -9.642,2.678 -9.642,7.901l0,7.961c0,5.259 4.791,7.901 9.546,7.901c3.038,0 6.7,-1.441 8.718,-5.187L15.672,16.224z"/><path fill="${strong}" fill-rule="evenodd" d="M9.08,0.59l5.644,0L23.477,24.005l-6.652,0l-1.597,-4.695l-6.544,0L7.17,24.005l-6.652,0l3.638,-9.954l5.92,0l3.674,0l-1.693,-6.844l-0.168,0l-1.057,4.011l-4.167,-3.999L9.08,0.59z"/><path fill="${light}" d="M21.015,18.578l-5.331,-2.353c-0.612,1.813 -1.561,2.39 -3.71,3.074l4.479,3.566C18.217,22.072 19.874,20.691 21.015,18.578z"/></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  // The tab's icon and the patcher's title are images with an address of their own.
  let logoAddress = null;
  function updateImages() {
    document.querySelectorAll('link[rel~="icon"], h1 > img').forEach(image => {
      const name = image.tagName === 'IMG' ? 'src' : 'href';
      image.dataset.original ||= image.getAttribute(name);
      const address = logoAddress || image.dataset.original;
      if (image.getAttribute(name) !== address) image.setAttribute(name, address);
    });
  }

  function apply(hex) {
    if (hex === DEFAULT) {
      Object.keys(shades(hex)).concat('--logo').forEach(name => root.style.removeProperty(name));
      logoAddress = null;
    } else {
      const colors = shades(hex);
      Object.entries(colors).forEach(([name, value]) => root.style.setProperty(name, value));
      logoAddress = logo(colors['--accent-strong'], colors['--accent']);
      root.style.setProperty('--logo', `url("${logoAddress}")`);
    }
    updateImages();
  }

  let current = DEFAULT;
  try {
    const saved = localStorage.getItem(KEY);
    if (/^#[0-9a-f]{6}$/.test(saved)) current = saved;
  } catch { /* Storage is turned off: the color lasts until the page is closed. */ }
  if (current !== DEFAULT) apply(current);

  function addPicker() {
    updateImages();
    const title = document.querySelector('#aliucord-documentation, main > h1');
    if (!title) return;
    const top = document.createElement('div');
    top.className = 'page-top';
    title.replaceWith(top);
    const picker = document.createElement('div');
    picker.className = 'accent-picker';
    picker.innerHTML = `
      <button type="button" class="accent-toggle" aria-label="Accent color" title="Accent color" aria-expanded="false" aria-controls="accent-menu">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.9-.9 1.9-1.9 0-1.2-.9-1.5-.9-2.5 0-.9.7-1.6 1.7-1.6H17a4 4 0 0 0 4-4c0-4.500-4-8-9-8z"/><circle cx="7.500" cy="12" r="1.300"/><circle cx="9.800" cy="7.800" r="1.300"/><circle cx="14.600" cy="7.500" r="1.300"/></svg>
      </button>
      <div class="accent-menu" id="accent-menu" role="group" aria-label="Accent color" hidden>
        <span>Accent color</span>
        <div class="accent-colors"></div>
        <label class="accent-custom">Your own <input type="color" aria-label="Your own accent color"></label>
      </div>`;
    top.append(title, picker);

    const toggle = picker.querySelector('.accent-toggle');
    const menu = picker.querySelector('.accent-menu');
    const custom = picker.querySelector('.accent-custom');
    const input = custom.querySelector('input');
    const swatches = PRESETS.map(([name, hex]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = name;
      button.setAttribute('aria-label', name);
      button.style.setProperty('--swatch', hex);
      button.addEventListener('click', () => pick(hex));
      picker.querySelector('.accent-colors').append(button);
      return button;
    });

    function showPicked() {
      swatches.forEach((button, index) => button.setAttribute('aria-pressed', String(PRESETS[index][1] === current)));
      custom.classList.toggle('is-picked', PRESETS.every(([, hex]) => hex !== current));
      input.value = current;
    }
    function pick(hex) {
      current = hex.toLowerCase();
      apply(current);
      showPicked();
      try {
        if (current === DEFAULT) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, current);
      } catch { /* As above */ }
    }
    function open(shown) {
      menu.hidden = !shown;
      toggle.setAttribute('aria-expanded', String(shown));
    }

    input.addEventListener('input', () => pick(input.value));
    toggle.addEventListener('click', () => open(menu.hidden));
    picker.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || menu.hidden) return;
      open(false);
      toggle.focus();
    });
    document.addEventListener('pointerdown', event => { if (!picker.contains(event.target)) open(false); });
    showPicked();
  }
  document.addEventListener('DOMContentLoaded', addPicker);
})();
