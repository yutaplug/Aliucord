/* The app's parts that can be clicked, and the screens they're on. Where each color comes from was read from Discord
   126.21's layouts and code; engine.js explains the kinds. "tint" is a drawable a theme can paint in one color, and
   "special" one of the plugin's own names, and
   "prefer" the simple color to offer first. "source" and "tint" can be different in the Light theme. */
const both = (dark, light) => ({ dark, light });

const PARTS = [
  // id, name on the page, CSS property, kind, source, more
  ['statusbar', 'Status bar', 'background-color', 'code', 'colorBackgroundTertiary', { special: 'statusbar' }],
  // Servers and channels
  ['servers', 'Server list', 'background-color', 'view', 'colorBackgroundTertiary'],
  ['dm-button', 'DMs button', 'background-color', 'code', 'colorBackgroundSecondary'],
  ['dm-icon', 'DMs button\'s icon', 'color', 'code', 'primary_300'],
  ['server', 'Server without a picture', 'background-color', 'code', 'colorBackgroundPrimary'],
  ['server-text', 'Letters of a server without a picture', 'color', 'code', 'colorHeaderPrimary'],
  ['server-selected', 'Line next to the open server', 'background-color', 'color', 'white'],
  ['server-unread', 'Dot next to unread servers and channels', 'background-color', 'view', 'colorInteractiveActive'],
  ['folder', 'Open server folder', 'background-color', 'color', both('primary_600', 'white'),
    { tint: both('drawable_open_folder_dark', 'drawable_open_folder_light') }],
  ['badge', 'Ping badge', 'background-color', 'color', 'status_red_500'],
  ['badge-text', 'Number in the ping badge', 'color', 'color', 'white'],
  ['channels', 'Channel list', 'background-color', 'view', 'colorBackgroundSecondary'],
  ['channels-title', 'Server name', 'color', 'code', 'colorInteractiveActive'],
  ['category', 'Category', 'color', 'code', 'colorChannelDefault'],
  ['channel', 'Channel', 'color', 'code', 'colorChannelDefault'],
  ['channel-unread', 'Unread channel', 'color', 'code', 'colorInteractiveActive'],
  ['channel-muted', 'Muted channel', 'color', 'code', 'colorInteractiveMuted'],
  ['channel-open', 'Behind the open channel', 'background-color', 'plain', both('#42464d', '#d4d7dc'),
    { tint: both('drawable_overlay_channels_selected_dark', 'drawable_overlay_channels_selected_light'), prefer: 'active_channel' }],
  ['channel-open-text', 'Name of the open channel', 'color', 'code', 'colorInteractiveActive'],
  ['thread-line', 'Line next to threads', 'border-color', 'view', 'colorBackgroundAccent'],
  ['voice-user', 'Someone in a voice channel', 'color', 'view', 'colorChannelDefault'],
  ['speaking', 'Ring around someone who\'s talking', 'border-color', 'color', 'status_green_600', { tint: 'drawable_voice_user_background_speaking' }],
  ['unreads', 'Button for unread channels', 'background-color', 'view', 'primary_400', { tint: 'drawable_button_grey' }],
  ['unreads-text', 'Text of the button for unread channels', 'color', 'color', 'white'],
  ['tabs', 'Bottom bar', 'background-color', 'view', 'colorTabsBackground'],
  ['tab', 'Bottom bar\'s icons', 'color', 'code', 'colorInteractiveNormal'],
  ['tab-open', 'Icon of the open tab', 'color', 'code', 'colorTabsIconActive'],
  // Statuses
  ['online', 'Online', 'color', 'plain', '#3ba55c', { tint: 'ic_status_online_16dp' }],
  ['idle', 'Idle', 'color', 'plain', '#faa61a', { tint: 'ic_status_idle_16dp' }],
  ['dnd', 'Do Not Disturb', 'color', 'plain', '#ed4245', { tint: 'ic_status_dnd_16dp' }],
  ['offline', 'Offline', 'color', 'plain', '#747f8d', { tint: 'ic_status_invisible_16dp' }],
  // Chat
  ['toolbar', 'Top bar', 'background-color', 'view', 'toolbarColor'],
  ['toolbar-title', 'Title in the top bar', 'color', 'view', 'colorHeaderPrimary'],
  ['toolbar-icon', 'Menu icon in the top bar', 'color', 'code', 'colorInteractiveActive'],
  ['chat', 'Chat', 'background-color', 'view', 'colorBackgroundPrimary'],
  ['name', 'Name without a role color', 'color', 'code', 'colorHeaderPrimary'],
  ['time', 'Time of a message', 'color', 'view', 'colorTextMuted'],
  ['message', 'Message', 'color', 'view', 'colorTextNormal'],
  ['edited', '(edited)', 'color', 'code', 'colorTextMuted'],
  ['link', 'Link', 'color', 'code', 'colorTextLink'],
  ['bot', 'BOT tag', 'background-color', 'view', 'color_brand'],
  ['bot-text', 'Text of the BOT tag', 'color', 'color', 'white'],
  ['mention', 'Behind a mention', 'background-color', 'code', 'theme_chat_mention_background'],
  ['mention-text', 'Mention', 'color', 'code', 'theme_chat_mention_foreground'],
  ['pinged', 'Message that mentions you', 'background-color', 'code', 'theme_chat_mentioned_me', { prefer: 'mention_highlight' }],
  ['pinged-line', 'Line next to a message that mentions you', 'background-color', 'name', 'status_yellow_500'],
  ['reply-line', 'Line next to a reply', 'border-color', 'view', 'colorBackgroundAccent'],
  ['quote', 'Line next to a quote', 'border-color', 'code', 'theme_chat_block_quote_divider'],
  ['code', 'Code', 'background-color', 'code', 'theme_chat_code'],
  ['code-border', 'Border of a code block', 'border-color', 'code', 'theme_chat_codeblock_border'],
  ['spoiler', 'Hidden spoiler', 'background-color', 'code', 'theme_chat_spoiler_bg'],
  ['spoiler-open', 'Spoiler you tapped', 'background-color', 'code', 'theme_chat_spoiler_bg_visible'],
  ['embed', 'Embed', 'background-color', 'code', 'colorBackgroundSecondary'],
  ['embed-title', 'Title of an embed', 'color', 'view', 'colorHeaderPrimary'],
  ['reaction', 'Reaction', 'background-color', 'view', 'colorBackgroundSecondary'],
  ['reaction-text', 'Number on a reaction', 'color', 'view', 'colorInteractiveNormal'],
  ['reacted', 'Reaction you added', 'background-color', 'view', 'color_brand_alpha_20'],
  ['reacted-border', 'Border of a reaction you added', 'border-color', 'view', 'color_brand_560'],
  ['reacted-text', 'Number on a reaction you added', 'color', 'view', 'colorInteractiveActive'],
  ['new-line', '"New messages" line', 'color', 'name', 'status_red_500'],
  ['blocked', 'Messages from someone you blocked', 'background-color', 'code', 'theme_chat_blocked_bg', { special: 'blocked_bg' }],
  ['blocked-text', 'Text of blocked messages', 'color', 'view', 'theme_chat_blocked_text'],
  ['chat-box', 'Chat box', 'background-color', 'view', 'colorBackgroundSecondaryAlt', { tint: 'drawable_flex_input_bg' }],
  ['chat-box-hint', 'Hint in the chat box', 'color', 'view', 'colorTextMuted'],
  ['chat-box-icon', 'Icons in the chat box', 'color', 'view', 'colorInteractiveNormal'],
  // Members
  ['members-top', 'Channel buttons above the member list', 'background-color', 'view', 'colorBackgroundSecondary'],
  ['members-button', 'Text and icons of the channel buttons', 'color', 'view', 'colorInteractiveNormal'],
  ['members', 'Member list', 'background-color', 'view', 'colorBackgroundPrimary'],
  ['members-role', 'Role in the member list', 'color', 'view', 'colorHeaderSecondary'],
  ['member', 'Member without a role color', 'color', 'code', 'primary_000'],
  ['member-activity', 'What a member is doing', 'color', 'view', 'primary_400'],
  // Settings
  ['settings', 'Settings page', 'background-color', 'view', 'colorBackgroundPrimary'],
  ['settings-title', 'Title of a group of settings', 'color', 'view', 'colorHeaderSecondary'],
  ['settings-text', 'Setting', 'color', 'view', 'settings_text_color'],
  ['settings-line', 'Line between settings', 'background-color', 'view', 'colorPrimaryDivider'],
  ['nitro', 'Nitro icon', 'color', 'color', 'brand', { tint: 'ic_nitro_rep' }],
  ['nitro-text', 'Nitro setting', 'color', 'view', 'colorControlBrandForeground'],
  ['switch', 'Switch that\'s on', 'color', 'view', 'colorCompoundButton'],
  ['field', 'Text field', 'background-color', 'view', 'colorBackgroundTertiary', { special: 'input_background' }],
  ['field-text', 'Text in a text field', 'color', 'view', 'colorTextNormal'],
  ['button', 'Button', 'background-color', 'color', 'brand_new_500'],
  ['button-green', 'Green button', 'background-color', 'color', 'status_green_600'],
  ['button-red', 'Red button', 'background-color', 'color', 'status_red_500'],
  ['button-text', 'Text of a button', 'color', 'color', 'white'],
  // Profile
  ['profile', 'Top of a profile', 'background-color', 'view', 'colorBackgroundTertiary'],
  ['profile-body', 'Rest of a profile', 'background-color', 'view', 'colorBackgroundSecondary'],
  ['profile-name', 'Name in a profile', 'color', 'code', 'colorHeaderPrimary'],
  ['profile-tag', 'Tag after the name in a profile', 'color', 'code', 'colorHeaderSecondary'],
  ['profile-button', 'Buttons in a profile', 'color', 'view', 'primary_300'],
  ['profile-friend', '"Add Friend" in a profile', 'color', 'color', 'status_green_600'],
  ['profile-card', 'Box in a profile', 'background-color', 'view', 'colorBackgroundPrimary'],
  ['profile-text', 'About me', 'color', 'view', 'colorHeaderSecondary'],
  ['profile-item', 'Setting in a profile', 'color', 'view', 'colorInteractiveActive'],
].map(([id, label, property, kind, source, more]) => ({ id, label, property, kind, source, ...more }));

/* A part's element. What isn't a part (avatars, role colors) keeps its color, as in the app. */
const part = (id, content = '', style = '') => `<span class="p-${id} ${style}" data-part="${id}">${content}</span>`;
const block = (id, content = '', style = '') => `<div class="p-${id} ${style}" data-part="${id}">${content}</div>`;
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
const ICONS = {
  hash: 'M9 4 7 20M17 4l-2 16M4.500 9h16M3.500 15h16',
  voice: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  thread: 'M5 5h14v10h-8l-4 4v-4H5z',
  down: 'm6 9 6 6 6-6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500',
  chat: 'M4 5h16v11h-9l-5 4v-4H4z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  at: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 8v5.500a2.500 2.500 0 0 0 5 0V12a9 9 0 1 0-3.500 7',
  plus: 'M12 5v14M5 12h14',
  gift: 'M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9C9 9 7 7.500 8 5.500s4 0 4 3.500c0-3.500 3-5.500 4-3.500S15 9 12 9z',
  smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 14c1 2 2.500 3 4 3s3-1 4-3M9 9.500v.1M15 9.500v.1',
  pin: 'M9 4h6l-1 6 4 4H6l4-4zM12 14v6',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7',
  lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  palette: 'M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500S14 16 15 16h3a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM8 12v.1M10 8v.1M15 8v.1',
  boost: 'M12 3 6 9v6l6 6 6-6V9zM12 8l-2.500 2.500v3L12 16l2.500-2.500v-3z',
  phone: 'M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3c0 2-1.500 3-3 3C10 20.500 3.500 14 3 6c0-1.500 1-3 3-3z',
  video: 'M3 7h12v10H3zM15 11l6-3v8l-6-3z',
};
const STATUS = { online: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', idle: 'M10 4a8 8 0 1 0 10 10A7 7 0 0 1 10 4z',
  dnd: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM8 10.500h8v3H8z', offline: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 4.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7z' };
const avatar = (color, status, size = '') => `<span class="avatar ${size}" style="--avatar:${color}">${icon('person')}${status
  ? `<span class="status p-${status}" data-part="${status}"><svg viewBox="2 2 20 20" aria-hidden="true"><path fill-rule="evenodd" d="${STATUS[status]}"/></svg></span>` : ''}</span>`;
const badge = number => part('badge', part('badge-text', number));
const tag = part('bot', part('bot-text', 'BOT'));
const wallpaper = '<div class="wallpaper" aria-hidden="true"><div></div></div>';

const tabBar = open => block('tabs', ['chat', 'people', 'search', 'at'].map((name, index) => (
  part(index === open ? 'tab-open' : 'tab', icon(name)))).join('') + avatar('#e67e22', 'online', 'small'));
const topBar = (title, start = 'menu', end = '') => block('toolbar', part('toolbar-icon', icon(start)) + part('toolbar-title', title) + end);
const says = (color, name, time, content, style = '') => `<div class="message ${style}">${avatar(color)}<div class="message-text"><div>${name} ${part('time', time)}</div>${content}</div></div>`;
const setting = (name, text, end = '') => `<div class="setting">${part('settings-text', `${icon(name)}<span>${text}</span>`, 'row')}${end}</div>`;
const memberRow = (color, status, name, activity = '') => `<div class="member-row">${avatar(color, status)}<div><div>${name}</div>${activity ? part('member-activity', activity) : ''}</div></div>`;

const SCREENS = [
  { id: 'servers', label: 'Channels', html: `
    <div class="panels">
      ${block('servers', `
        <div class="server-row">${part('dm-button', part('dm-icon', icon('chat')), 'server')}</div>
        <div class="server-row">${part('server-selected')}<span class="server" style="background:#3f8f7a">🌿</span></div>
        <div class="server-row">${part('server-unread')}${part('server', part('server-text', 'YP'), 'server')}</div>
        <div class="server-row"><span class="server" style="background:#b0607f">🎮</span>${badge(3)}</div>
        ${block('folder', '<span class="server" style="background:#5a6fb8">🎵</span><span class="server" style="background:#b98a3c">📷</span>')}`)}
      ${block('channels', `
        <div class="channels-top">${part('channels-title', `Plant club ${icon('down')}`, 'row')}</div>
        ${part('category', `${icon('down')} Text channels`, 'row caps')}
        ${block('channel-open', part('channel-open-text', `${icon('hash')} general`, 'row'), 'channel-row')}
        <div class="channel-row thread">${part('thread-line')}${part('channel', 'watering tips', 'row')}</div>
        <div class="channel-row">${part('server-unread')}${part('channel-unread', `${icon('hash')} photos`, 'row')}${badge(1)}</div>
        <div class="channel-row">${part('channel', `${icon('hash')} questions`, 'row')}</div>
        <div class="channel-row">${part('channel-muted', `${icon('hash')} bot-commands`, 'row')}</div>
        ${part('category', `${icon('down')} Voice channels`, 'row caps')}
        <div class="channel-row">${part('channel', `${icon('voice')} Greenhouse`, 'row')}</div>
        <div class="channel-row voice">${part('speaking', avatar('#9b59b6', '', 'tiny'))}${part('voice-user', 'Nova', 'row')}</div>
        <div class="channel-row voice"><span class="no-ring">${avatar('#1f8b4c', '', 'tiny')}</span>${part('voice-user', 'Pixel', 'row')}</div>
        <div class="unreads-row">${part('unreads', part('unreads-text', 'New unreads'))}</div>`)}
    </div>
    ${tabBar(0)}` },
  { id: 'chat', label: 'Chat', html: `
    ${topBar(`${icon('hash')} general`, 'menu', `${part('toolbar-icon', icon('search'))}${part('toolbar-icon', icon('people'))}`)}
    <div class="messages">
      ${says('#9b59b6', part('name', 'Nova'), 'Today at 09:12', part('message', `My monstera has a new leaf! ${part('edited', '(edited)')}<br>Pictures: ${part('link', 'https://example.com/leaf')}`)
    + `<div class="reactions">${part('reaction', `🌱 ${part('reaction-text', 4)}`)}${part('reacted-border', part('reacted', `💚 ${part('reacted-text', 7)}`))}</div>`)}
      <div class="reply">${part('reply-line')}${avatar('#9b59b6', '', 'tiny')}${part('name', 'Nova')} ${part('message', 'My monstera has a new leaf!', 'cut')}</div>
      ${says('#1f8b4c', '<strong style="color:#2ecc71">Pixel</strong>', 'Today at 09:14', part('message', `Nice! ${part('mention', part('mention-text', '@Nova'))} how often do you water it? ${part('spoiler', 'spoiler')} ${part('spoiler-open', 'open spoiler')}`))}
      ${part('new-line', '<i></i><b>New messages</b><i></i>')}
      ${block('pinged', part('pinged-line') + says('#e67e22', part('name', 'Juniper'), 'Today at 09:20', part('message', `${part('mention', part('mention-text', '@you'))} try ${part('code', 'water --weekly')}`)
    + part('quote', part('message', 'Once a week is enough')) + part('code-border', part('code', part('message', 'light: bright<br>water: 1/week')))))}
      ${says('#5865f2', `${part('name', 'Leafbot')} ${tag}`, 'Today at 09:21', part('embed', `${part('embed-title', 'Monstera deliciosa')}${part('message', 'Likes bright, indirect light.')}`))}
      ${block('blocked', part('blocked-text', '2 blocked messages'))}
    </div>
    <div class="chat-box-row">${part('chat-box-icon', icon('plus'))}${part('chat-box-icon', icon('gift'))}${block('chat-box', part('chat-box-hint', 'Message #general') + part('chat-box-icon', icon('smile')))}</div>`,
    panel: 'chat' },
  { id: 'members', label: 'Members', html: `
    ${block('members-top', ['search Search', 'pin Pins', 'bell Notifications', 'gear Settings'].map(entry => {
    const [name, text] = entry.split(' ');
    return part('members-button', `${icon(name)}${text}`);
  }).join(''))}
    <div class="member-list">
      ${part('members-role', 'Gardeners — 2', 'caps')}
      ${memberRow('#1f8b4c', 'online', '<strong style="color:#2ecc71">Pixel</strong>', 'Playing Stardew Valley')}
      ${memberRow('#5865f2', 'online', `${part('member', 'Leafbot')} ${tag}`)}
      ${part('members-role', 'Online — 3', 'caps')}
      ${memberRow('#9b59b6', 'idle', part('member', 'Nova'), 'Repotting everything')}
      ${memberRow('#e67e22', 'dnd', part('member', 'Juniper'), 'Listening to Spotify')}
      ${memberRow('#c0392b', 'online', part('member', 'Fern'))}
      ${part('members-role', 'Offline — 1', 'caps')}
      ${memberRow('#607d8b', 'offline', part('member', 'Moss'))}
    </div>`, panel: 'members' },
  { id: 'profile', label: 'Profile', html: `
    <div class="banner">${avatar('#9b59b6', 'idle', 'large')}</div>
    <div class="profile-text">${part('profile-name', 'Nova')}${part('profile-tag', '#0042')}</div>
    <div class="profile-buttons">${part('profile-button', `${icon('chat')}Message`)}${part('profile-button', `${icon('phone')}Call`)}${part('profile-button', `${icon('video')}Video`)}${part('profile-friend', `${icon('people')}Add Friend`)}</div>
    ${part('settings-line')}
    ${block('profile-body', `${part('settings-title', 'About me', 'caps')}
    ${block('profile-card', part('profile-text', 'Plants, mostly. Ask me about ferns.'))}
    ${part('settings-title', 'Voice settings', 'caps')}
    ${block('profile-card', `<div class="setting">${part('profile-item', 'Mute')}${part('switch', '<i></i>')}</div>`)}
    ${part('settings-title', 'Note', 'caps')}
    ${block('field', part('chat-box-hint', 'Tap to add a note'))}`)}`, panel: 'profile' },
  { id: 'settings', label: 'Settings', html: `
    ${topBar('User Settings', 'gear')}
    <div class="settings-list">
      ${part('settings-title', 'User settings', 'caps')}
      ${setting('person', 'My Account')}${setting('lock', 'Privacy & Safety')}
      ${part('settings-line')}
      ${part('settings-title', 'Nitro settings', 'caps')}
      <div class="setting"><span class="row">${part('nitro', icon('boost'))}${part('nitro-text', 'Get Nitro')}</span></div>
      ${part('settings-line')}
      ${part('settings-title', 'App settings', 'caps')}
      ${setting('palette', 'Appearance')}${setting('bell', 'Notifications', part('switch', '<i></i>'))}
      <div class="settings-form">${block('field', part('field-text', 'A text field'))}
      <div class="buttons">${part('button', part('button-text', 'Save'))}${part('button-green', part('button-text', 'Join'))}${part('button-red', part('button-text', 'Log out'))}</div></div>
    </div>
    ${tabBar(-1)}`, panel: 'settings' },
];
