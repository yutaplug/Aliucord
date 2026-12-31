/* What a theme does to the app, worked out the way the Themes plugin does it (ColorEngine.kt, ThemeResolver.kt and
   Constants.kt in yutaplugins). Keep the tables and rules here the same as there.

   A color reaches the screen in one of these ways ("kind" in parts.js):
   - code:  Discord's code asks for a theme attribute. A theme can set the attribute itself (ATTRIBUTE_NAMES).
   - view:  a layout or shape uses a theme attribute.
   - color: a layout or shape uses a color.
   - name:  Discord's code asks for a color by its name.
   Without anything more specific, all of them go by value: every color value belongs to one name, the last of
   Discord's colors that has it, and only that name changes it. */
const Engine = (() => {
  const SIMPLE = {
    accent: 'Links, buttons, mentions, switches and other parts in Discord\'s purple-blue',
    background: 'The chat, the channel list, the member list, the bottom bar and most pages',
    background_secondary: 'The server list, the chat box, text fields, embeds, the open channel, the status bar and more',
    mention_highlight: 'Messages that mention you',
    active_channel: 'The open channel',
    statusbar: 'The status bar at the top of the screen',
    input_background: 'Text fields',
    blocked_bg: 'Messages from people you blocked',
  };
  // Not Discord's colors: the plugin handles these by itself.
  const SPECIAL = ['statusbar', 'input_background', 'active_channel', 'blocked_bg'];
  const SPECIAL_ATTRIBUTES = {
    input_background: ['colorInputBackground'],
    active_channel: ['colorBackgroundModifierSelected'],
    blocked_bg: ['theme_chat_blocked_bg'],
  };
  const CHANNEL_OVERLAYS = ['drawable_overlay_channels_selected_dark', 'drawable_overlay_channels_selected_light',
    'drawable_overlay_channels_active_dark', 'drawable_overlay_channels_active_light'];
  const SIMPLE_NAMES = {
    accent: ['link', 'link_light', 'brand_new', 'brand_new_230', 'brand_new_360', 'brand_new_500', 'brand_new_530',
      'brand_new_560', 'brand_new_600', 'uikit_btn_bg_color_selector_brand', 'uikit_btn_bg_color_selector_secondary_dark',
      'uikit_btn_compound_color_selector_dark', 'uikit_btn_compound_color_selector_light'],
    background: ['dark_grey_2', 'primary_600', 'primary_660', 'primary_800', 'primary_dark_600', 'primary_dark_630',
      'primary_dark_800'],
    background_secondary: ['primary_500', 'primary_630', 'primary_700', 'primary_dark_660', 'primary_dark_700',
      'input_background', 'statusbar', 'active_channel'],
  };
  const SIMPLE_ATTRIBUTES = {
    accent: ['color_brand', 'color_brand_500', 'colorControlBrandForeground', 'colorControlActivated', 'colorTextLink',
      'theme_chat_mention_background', 'theme_chat_mention_foreground'],
    background: ['colorSurface', 'colorBackgroundFloating', 'colorTabsBackground', 'theme_chat_spoiler_inapp_bg',
      'primary_600', 'primary_660', 'primary_800'],
    background_secondary: ['colorBackgroundTertiary', 'colorBackgroundSecondary', 'primary_700', 'theme_chat_spoiler_bg'],
  };
  // [name in Discord's Dark theme, name in its Light theme, the attributes it sets]
  const ATTRIBUTE_NAMES = [
    ['brand_new', 'brand_new', ['color_brand']],
    ['brand_new_360', 'brand_new_500', ['colorControlBrandForeground']],
    ['brand_new_260', 'brand_new_530', ['theme_chat_mention_foreground']],
    ['brand_new_500', 'brand_new_500', ['color_brand_500']],
    ['brand_360', 'brand_500', ['colorControlActivated']],
    ['brand_500_alpha_20', 'brand_new_160', ['theme_chat_mention_background']],
    ['link', 'link_light', ['colorTextLink']],
    ['mention_highlight', 'mention_highlight', ['theme_chat_mentioned_me']],
    ['primary_dark_600', 'white', ['colorBackgroundPrimary']],
    ['primary_dark_800', 'white', ['colorSurface', 'colorBackgroundFloating', 'colorTabsBackground']],
    ['primary_600', 'primary_300', ['primary_600', 'theme_chat_spoiler_inapp_bg']],
    ['primary_630', 'white_1', ['theme_chat_code']],
    ['primary_660', 'white_2', ['primary_660', 'theme_chat_codeblock_border']],
    ['primary_700', 'primary_light_200', ['primary_700', 'colorBackgroundTertiary', 'colorBackgroundSecondary']],
    ['primary_800', 'primary_200', ['primary_800']],
    ['primary_900', 'primary_100', ['primary_900']],
    ['primary_300', 'primary_700', ['theme_chat_spoiler_bg']],
    ['black_alpha_10', 'white_alpha_10', ['theme_chat_spoiler_bg_visible']],
  ];

  const colors = new Map(DISCORD_COLORS.trim().split('\n').map(line => {
    const [name, value] = line.split(' ');
    return [name, parseInt(value, 16)];
  }));
  const owners = new Map(); // A color value to the one name that changes it
  colors.forEach((value, name) => { if (value) owners.set(value, name); });
  const attribute = (name, mode) => parseInt(DISCORD_ATTRIBUTES[mode][name] || '0', 16);

  /* A theme's color as an unsigned number, or null: Material You names depend on the phone's wallpaper. */
  function parse(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value) >>> 0;
    if (typeof value !== 'string') return null;
    const text = value.trim();
    if (/^-?\d+$/.test(text)) return Number(text) >>> 0;
    let hex = /^#([0-9a-f]+)$/i.exec(text)?.[1];
    if (!hex) return null;
    if (hex.length === 3 || hex.length === 4) hex = [...hex].map(digit => digit + digit).join('');
    if (hex.length === 6) hex = `ff${hex}`;
    return hex.length === 8 ? parseInt(hex, 16) : null;
  }

  function resolve(theme, mode) {
    const named = new Map();
    const attributes = new Map();
    const tints = new Map();
    const special = new Map();
    const byName = {};
    ATTRIBUTE_NAMES.forEach(([dark, light, targets]) => {
      const name = mode === 'light' ? light : dark;
      byName[name] = (byName[name] || []).concat(targets);
    });
    const setAttributes = (name, color) => (Object.hasOwn(byName, name) ? byName[name] : []).forEach(target => attributes.set(target, color));
    const setColor = (name, color) => {
      if (SPECIAL.includes(name)) {
        special.set(name, color);
        (SPECIAL_ATTRIBUTES[name] || []).forEach(target => attributes.set(target, color));
      } else named.set(name, color);
    };
    const each = (section, action) => Object.entries(theme[section] || {}).forEach(([name, value]) => {
      const color = parse(value);
      if (color !== null) action(name, color);
    });

    each('simple_colors', (name, color) => {
      (Object.hasOwn(SIMPLE_NAMES, name) ? SIMPLE_NAMES[name] : []).forEach(target => setColor(target, color));
      (Object.hasOwn(SIMPLE_ATTRIBUTES, name) ? SIMPLE_ATTRIBUTES[name] : []).forEach(target => {
        attributes.set(target, target === 'theme_chat_mention_background' ? (0x1a000000 | (color & 0xffffff)) >>> 0 : color);
      });
      if (name === 'accent') ['ic_nitro_rep', 'drawable_voice_indicator_speaking'].forEach(target => tints.set(target, color));
      if (name === 'background_secondary' || name === 'active_channel') CHANNEL_OVERLAYS.forEach(target => tints.set(target, color));
      if (name === 'mention_highlight') {
        setColor('status_yellow_500', (color | 0xff000000) >>> 0);
        setAttributes(name, color);
      }
      if (SPECIAL.includes(name)) setColor(name, color);
    });
    each('colors', (name, color) => {
      if (name === 'brand_500') tints.set('ic_nitro_rep', color);
      setColor(name, color);
      setAttributes(name, color);
    });
    each('drawable_tints', (name, color) => tints.set(name, color));

    const values = new Map();
    named.forEach((color, name) => {
      const original = colors.get(name);
      if (original && owners.get(original) === name) values.set(original, color);
    });
    // A color the theme itself made is never changed again.
    const outputs = new Set([...named.values(), ...attributes.values(), ...special.values()]);
    const swap = value => (values.has(value) && !outputs.has(value) ? values.get(value) : value);
    return { mode, named, attributes, tints, special, swap };
  }

  const pick = (value, mode) => (value && typeof value === 'object' ? value[mode] : value);

  /* A part's own color in Discord, without a theme. */
  function original(part, mode) {
    const source = pick(part.source, mode);
    if (part.kind === 'code' || part.kind === 'view') return attribute(source, mode);
    if (part.kind === 'plain') return parse(source);
    return colors.get(source);
  }

  /* The color a part has with a theme. */
  function paint(part, state) {
    if (part.special && state.special.has(part.special)) return state.special.get(part.special);
    const tint = pick(part.tint, state.mode);
    if (tint && state.tints.has(tint)) return state.tints.get(tint);
    const source = pick(part.source, state.mode);
    if (part.kind === 'code' && state.attributes.has(source)) return state.attributes.get(source);
    if (part.kind === 'name' && state.named.has(source)) return state.named.get(source);
    const value = original(part, state.mode);
    return part.kind === 'plain' ? value : state.swap(value);
  }

  const PROBE = 0xff010203;
  function withColor(theme, section, name, color) {
    return { ...theme, [section]: { ...theme[section], [name]: color } };
  }
  const sameColor = (one, other) => (one & 0xffffff) === (other & 0xffffff);

  /* Every name that can change this part right now, the one that changes the least first. Each has the ids of the
     parts it changes. Names something else in the theme wins over are left out. */
  function namesFor(part, theme, mode, parts) {
    const found = [];
    const add = (section, name) => {
      if (name && !found.some(entry => entry.section === section && entry.name === name)) found.push({ section, name });
    };
    const source = pick(part.source, mode);
    if (part.kind === 'code') {
      ATTRIBUTE_NAMES.forEach(([dark, light, targets]) => {
        const name = mode === 'light' ? light : dark;
        if (targets.includes(source)) add(Object.hasOwn(SIMPLE, name) ? 'simple_colors' : 'colors', name);
      });
    }
    if (part.kind === 'name') add('colors', source);
    if (part.kind !== 'plain') add('colors', owners.get(original(part, mode)));
    add('drawable_tints', pick(part.tint, mode));
    Object.keys(SIMPLE).forEach(name => add('simple_colors', name));

    found.forEach(entry => { entry.changes = changedBy(entry, theme, mode, parts); });
    const special = ['mention_highlight', ...SPECIAL];
    const wide = entry => entry.section === 'simple_colors' && !special.includes(entry.name);
    const preferred = entry => entry.section === 'simple_colors' && entry.name === part.prefer;
    return found.filter(entry => entry.changes.includes(part.id))
      .sort((a, b) => preferred(b) - preferred(a) || wide(a) - wide(b) || a.changes.length - b.changes.length);
  }
  function changedBy({ section, name }, theme, mode, parts) {
    const state = resolve(withColor(theme, section, name, PROBE), mode);
    return parts.filter(part => sameColor(paint(part, state), PROBE)).map(part => part.id);
  }

  return { SIMPLE, colors, parse, resolve, original, paint, namesFor, changedBy };
})();
