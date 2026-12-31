# Aliucord documentation

<link rel="stylesheet" href="/Aliucord/assets/css/custom.css?v=dark-39">
<script src="/Aliucord/assets/js/accent.js?v=1"></script>
<link rel="icon" type="image/svg+xml" href="/Aliucord/assets/favicon.svg">
<script src="/Aliucord/assets/js/sections.js?v=5" defer></script>
<script src="/Aliucord/assets/js/theme-search.js?v=3" defer></script>
<script src="/Aliucord/assets/js/search.js?v=4" defer></script>
<script src="/Aliucord/assets/js/suggestions.js?v=21" defer></script>
<script src="/Aliucord/assets/js/fixes-beta.js?v=3" defer></script>

<nav class="section-selector" aria-label="Documentation sections">
  <span class="section-selector-label">Choose a section</span>
  <div class="section-links">
    <a href="#beginner-guide">Beginner guide</a>
    <a href="#backports">Backports</a>
    <a href="#changelog">Changelog</a>
    <a href="#forks">Forks</a>
    <a href="#missing-features">Missing features</a>
    <a class="featured" href="/Aliucord/patcher/">Patcher (beta) <span>New</span></a>
    <a class="featured" href="/Aliucord/theme-maker/">Theme maker <span>New</span></a>
    <a href="#sounds">Sounds</a>
    <a href="#making-themes">Making themes</a>
    <a href="#ui">UI</a>
    <a href="#userpfp-and-bg">UserPFP and BG</a>
    <a href="#how-to-logcat">How to logcat</a>
    <a href="#themer-fixer">Themer Fixer</a>
    <a href="#my-plugins">My plugins</a>
    <a href="#suggestions">Suggestions</a>
    <a href="#faq">FAQ</a>
  </div>
</nav>

# Beginner guide

### READING [FAQ](/Aliucord/#faq) IS HIGHLY RECOMMENDED

### How to install Aliucord
Download the latest [Manager APK](https://github.com/Aliucord/Manager/releases/download/v1.3.0/aliucord-manager-v1.3.0.apk) and install it. Once installed, open it and grant all perms, then press "New install" and proceed with the installation.

**Without the Manager (beta):** the [Aliucord patcher](patcher/) makes the Aliucord APK in your browser, on your phone or a computer. Use the Manager if it doesn't work for you.

### How to install plugins
1. Join the [Aliucord Discord server](https://discord.gg/EsNDvBaHVU)
2. Make sure you are using the Aliucord app
3. Go to `#plugins-list` or `#new-plugins` channels and hold any message
4. Click on `View [Author]'s Plugins` for `#plugins-list` or `Install [Plugin name]` for `#new-plugins`
5. Install the plugin you want

<details class="plugin-tips">
<summary>Plugin tips</summary>
<ul class="tips-list">
  <li><span class="tip-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></span><strong class="tip-label">Restart</strong><p>Most plugins need an app restart to work properly.</p></li>
  <li><span class="tip-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></svg></span><strong class="tip-label">Browse</strong><p>Use the PluginWeb plugin for a built-in plugin list.</p></li>
  <li><span class="tip-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span><strong class="tip-label">Search</strong><p>Find plugins with AliuSupport bot in <code>#bot-spam</code>. Type <code>!search plugins</code> followed by a plugin name or keyword.</p></li>
</ul>
</details>

<details id="how-to-install-plugins-manually" markdown="1">
<summary>How to install plugins manually</summary>

Required for [#unmaintained-plugins](https://discord.com/channels/811255666990907402/861935147272110100) channel

If you already have the plugin `.zip`, just follow two last steps.

1. Go to any plugin repository ([like this one](https://github.com/Juby210/Aliucord-plugins))
2. Click the branch button and select `builds`
3. Click the `[PluginName].zip` of the plugin you want
4. Click `Raw`, `View raw` or the download button to download the `.zip` file
5. Using a file manager ([we recommend Material Files](https://play.google.com/store/apps/details?id=me.zhanghai.android.files) ([F-Droid](https://f-droid.org/packages/me.zhanghai.android.files/))) move the downloaded `.zip` to the `Aliucord/plugins` folder
6. Restart Aliucord

</details>

### How to install themes
**If the theme you are using doesn't work for you, you are likely not using the right transparency mode**

**Fixes' New themes option works together with the Themes plugin (Themes 1.0.11 and Fixes 1.2.26 or later): your custom theme's colors and background win, and New themes colors the rest. It stays off while the Themer plugin is enabled, and turning it on disables Themer.**

1. Join the [Aliucord Discord server](https://discord.gg/EsNDvBaHVU)
2. Make sure you are using the Aliucord app
3. Install [Themes](https://github.com/yutaplug/yutaplugins/raw/builds/Themes.zip) plugin
4. Go to `#themes` channel and hold any message (NOT THE LINK)
5. Click on the first option `Install [Theme name]`
6. Go to Themes plugin settings and enable the theme along with the required transparency

If parts of the app aren't themed or still look like the old theme (often after switching from the Themer plugin), force stop the app and clear its cache: hold the Aliucord app icon, tap App info, then Force stop, and Storage > Clear cache. Your themes and settings are kept.

<p class="tip-card"><strong>Tip</strong> Want your own background, font or colors? See <a href="#making-themes">Making themes</a>.</p>

# Backports

<div class="doc-card doc-callout fixes-callout" markdown="1">
### Start with Fixes

**[Download Fixes](https://github.com/yutaplug/yutaplugins/raw/builds/Fixes.zip)** before anything on this list. It's one plugin that brings Discord 126.21 up to date: it fixes what's broken in this old version or stopped working with Discord's newer servers, and it backports a long list of features from newer Discord, so you don't need a separate plugin for each.

Among them: E2EE voice and video calls with the soundboard and a voice changer, bot slash commands, bot message layouts and forms, new Discord markdown, `@game` and `@time`, image descriptions, voice messages and an audio player, media groups, message bookmarks and reminders, forwarding messages, an account switcher, display names and pronouns, friend nicknames, pinned DMs and favorite channels, newer emojis with skin tones, the Devices page, call time in voice channels, new notification settings and the new report form, adding friends by username, QR code login, tap tap and swipe to reply, and much more.

Every option can be turned on or off in its settings, sorted into Essential, Backports, Other and Layout tabs with a search box. Many options replace a separate plugin, and Fixes offers to disable or uninstall those for you. The plugins below are for features Fixes doesn't have yet.

**See [Fixes in My plugins](#fixes) for everything it does.**
</div>

<details class="status-legend">
<summary>Status legend</summary>
<ul class="status-list">
  <li><span class="status-badge status-broken"><span aria-hidden="true">💣</span> Broken</span><span>Broken or partially broken.</span></li>
  <li><span class="status-badge status-beta"><span aria-hidden="true">🚧</span> Beta</span><span>Still in development or beta.</span></li>
  <li><span class="status-badge status-maintenance"><span aria-hidden="true">⚠️</span> Maintenance</span><span>Unusable, broken, or may compromise your account.</span></li>
</ul>
</details>

These plugins are recommended to get and fix features from new Discord. To install the plugins from here you need to click the plugin name, it will download the plugin `.zip`, now just move it to the `Aliucord/plugins` folder using a file manager & restart Aliucord in case it was open.

### Plugins

|Feature|Plugin Name|
|-|-|
|Quests|[ViewQuests](https://github.com/nyxiereal/AliucordPlugins/raw/builds/ViewQuests.zip) 🚧|
|Summaries|[Summaries](https://github.com/MCausc78/RNSucks/raw/builds/Summaries.zip) 🚧|
|Nick command|[SlashNick](https://github.com/rushiiMachine/aliucord-plugins/raw/builds/SlashNick.zip)|
|Webhooks|[EditWebhooks](https://github.com/c10udburst-discord/aliucord-plugins/raw/builds/EditWebhooks.zip)|
|Delete embed|[DeleteEmbeds](https://github.com/c10udburst-discord/aliucord-plugins/raw/builds/DeleteEmbeds.zip)|
|DMTabsV2|[DMTabs](https://github.com/OmegaSunkey/awesomeplugins/raw/builds/DMTabs.zip)|
|Remove attachments individually|[AttachmentRemover](https://github.com/RazerTexz/My-plugins/raw/builds/AttachmentRemover.zip)|
|Silent messages|[SilentMessages](https://github.com/RazerTexz/My-plugins/raw/builds/SilentMessages.zip)|
|Muting voice channels|[MuteVoiceAndStageChannels](https://github.com/Ushie/Aliucord-Plugins/raw/builds/MuteVoiceAndStageChannels.zip)|
|Persist message drafts|[PersistMessageDrafts](https://github.com/Ushie/Aliucord-Plugins/raw/builds/PersistMessageDrafts.zip)|
|Fix attachment limit|[AttachmentLimitFix](https://github.com/Ushie/Aliucord-Plugins/raw/builds/AttachmentLimitFix.zip)|
|Showing mentions inside muted-hidden channels|[ShowHiddenMutedChannelsWithMentions](https://github.com/Ushie/Aliucord-Plugins/raw/builds/ShowHiddenMutedChannelsWithMentions.zip)|
|Media channels|[MediaChannelFix](https://github.com/tsyqax/aliucord_plugins_tsq/raw/builds/MediaChannelFix.zip)|
|Media remix|[PhotoEditor](https://github.com/mantikafasi/AliucordPlugins/raw/builds/PhotoEditor.zip)|
|Ignoring users|[IgnoreFeature](https://github.com/pilotbellyt-spec/AliucordPlugins/raw/builds/IgnoreFeature.zip)|
|Message requests|[MessageRequests](https://github.com/pilotbellyt-spec/AliucordPlugins/raw/builds/MessageRequests.zip)|
|Jump to top in forums|[JumpToTop](https://github.com/pilotbellyt-spec/AliucordPlugins/raw/builds/JumpToTop.zip)|
|Auto idle status|[AutoIdle](https://github.com/autodistries/aliucord-plugins/raw/builds/AutoIdle.zip)|
|Keep video playing when scrolling|[KeepVideoPlaying](https://github.com/secp192k1/Aliucord-Plugins/raw/builds/KeepVideoPlaying.zip)|
|Shop|[Shop](https://github.com/yutaplug/yutaplugins/raw/builds/Shop.zip)|
|DM activities|[DMActivities](https://github.com/yutaplug/yutaplugins/raw/builds/DMActivities.zip)|
|Custom typing indicators|[CustomTypingIndicator](https://github.com/yutaplug/yutaplugins/raw/builds/CustomTypingIndicator.zip)|

### Built-in to Aliucord

- Viewing forwarded messages
- Upload size (20MB)
- Display names
- Pomelo usernames (`@username` instead of `username#1234`)
- Polls
- Pronouns
- New profile badges
- Avatar decorations
- Guild tags
- Nameplates
- Account standing
- `Larger File Uploads` guild perk
- New spoilered attachments

# Changelog

This page only shows the most relevant/important changes for most Aliucord users, if you want to see more internal changes that are not that relevant for normal Aliucord users, see the [commits page](https://github.com/Aliucord/Aliucord/commits/main).

### 2.12.0 (CURRENT VERSION) - December 15, 2026
- Fix the agree button on Discord's Terms of Service screen
- Show the Friend Request Accepted message correctly when you're the one who accepted the request
- Open images and videos in the media viewer from their original file instead of Discord's media proxy

### 2.11.0 - October 8, 2026
- Fix some images and videos showing as files
- No longer detect Aliucord as an old client in plugins like MessageLatency (incorrect date caused this)
- Fix opening threads by tapping them in a chat message
- Animated AVIF support
- More new Discord badges
- Add indicator for private profiles
- More detailed plugin update notifications
- Show unknown permissions when authorizing apps and fix Authorized Apps crash
- Add JFIF support

### 2.10.0 - September 17, 2026
- Support new 20MB file size limit
- Fix spoilered attachments
- Fix server icon long press
- Backport safety hub/account standing
- Fix jumping to archived threads
- Add support for Friend Request Accepted message type
- Fix "Larger File Uploads" guild boost perk
- Show authors for core plugins
- Add UI feedback to Token login
- Fix navbar in Plugin Settings Page

### 2.9.7 - June 28, 2026
- Fix avatars not loading
- Fix crash when clicking on safe mode status

### 2.9.6 - June 28, 2026
- Display avatars at correct resolution

### 2.9.5 - June 10, 2026
- Enable reply button in message actions for poll result messages
- Fix some memory leak issues caused by faulty base app code
- Fix animated webp rendering in various places
- Fix absence of create thread button in guilds that have community enabled
- Fix ViewProfileImages not working with avatar decorations

### 2.9.4 - May 15, 2026
- Fix crash when opening update notification and fix duplicate plugin entries

### 2.9.3 - May 14, 2026
- Revert "Support autocomplete entries with the same name" due to it causing app to be slow

### 2.9.2 - May 13, 2026
- Disable sticker suggestions by default
- Treat invalid local plugin versions as outdated
- Fix ghost unread indicator in guilds with forum channels
- Remove bio height limit
- Support autocomplete entries with the same name
- Fix mismatching clock data (e.g date formatters breaking, old timeouts suddenly being reapplied)

### 2.9.1 - May 4, 2026
- Fix scrolling bug in dm list

### 2.9.0 - May 3, 2026
- Fix CoreUpdater and PluginUpdater
- Allow muted DM's (including Group Channels) with unread mentions to appear in side bar

### 2.8.0 - May 1, 2026
- Load settings properly
- Fix Aliucord dir not being created
- Fix various PluginDownloader bugs
- Allow disabling updater

### 2.7.1 - February 7, 2026
- Support slowmode permission
- Fix collapsing bug
- Fix admin/owner perms to include new pins perm
- Scan for repo links only in plugin channels

### 2.7.0 - February 6, 2026
- Allow installing plugins from link context menu
- Fix token login
- Fix "Hide Muted Channels" option accidentally hiding muted threads with unread mentions from channel list
- Fix "Hide Muted Channels" option accidentally hiding channels that contain unread mentions
- Remove sideloading block warning
- Properly display decos during message send
- Display guild tags
- Implement nameplates
- Allow installing plugins from #bot-spam channel
- Fix avatar decorations alignment in DMs list

### 2.6.0 - November 18, 2025
- Temporarily fix Voice Chat until March
- Implement avatar decorations
- Fix animated webp emojis not rendering
- Add safe mode to disable all plugins
- Add missing experiments
- Disable smooth keyboard animation
- Add new Discord badges
- Disallow creating polls without permission
- Remove more billing upsells

### 2.5.0 - October 6, 2025
- Remove old voice workaround
- Don't remove billing if user has nitro (the "billing settings" section from settings is now also removed for non-nitro users)
- Fix links opening in aliucord's window instead of the link's app window (such as youtube)

### 2.4.0 - September 29, 2025
- User decorations coming soon
- Add Google sideloading block warning
- Rich video embed fix (such as fxtwitter)
- Italicize CorePlugins for /plugins command
- Randomize donation link in settings
- Fix AutoMod messages being broken (caused by ForwardedMessages)
- Disable school hubs dialog
- Add support for avif
- Remove billing
- Support new pin features
- Fix duplicate install buttons in #plugin-development channel

### 2.3.1 - August 24, 2025
- Fix various poll bugs
- Fix a crash when leaving a server with a forwarded message loaded
- Fix reply previews
- Add AlignThreads fix as a CorePlugin

# Forks

To install them, download the plugin `.zip` and move it to the `Aliucord/plugins` folder using a file manager & restart Aliucord in case it was open.

|Fork|Download|
|-|-|
|Waifuim fork by Serinova fixes the command being fully broken.|[Download Waifuim fork](https://github.com/OasisVee/AliucordPlugins3/raw/builds/Waifuim.zip)|
|NekosLife fork by Serinova fixes the command being fully broken.|[Download NekosLife fork](https://github.com/OasisVee/AliucordPlugins3/raw/builds/NekosLife.zip)|
|CheckLinks fork by Serinova fixes the majority of the urls not being checked (VirusTotal changed its link structure).|[Download CheckLinks fork](https://github.com/OasisVee/AliucordPlugins2/raw/builds/CheckLinks.zip)|
|Ip fork by Serinova fixes the `/ip` command.|[Download Ip fork](https://github.com/OasisVee/AliucordPluginsSc/raw/builds/Ip.zip)|
|SendEmbeds fork by Serinova makes the `/embed` command work again by using directwebhook (original API died).|[Download SendEmbeds fork](https://github.com/OasisVee/aliucord-pluginsC/raw/builds/SendEmbeds.zip)|
|TapTap fork by Rushii adds option to delete messages.|[Download TapTap fork](https://github.com/yutaplug/Aliucord/raw/builds/TapTap.zip)|
|TextReplace fork by DeafThing removes the character limit.|[Download TextReplace fork](https://github.com/DeafThing/aliucord-pluginsC/raw/builds/TextReplace.zip)|

# Missing Features

Compared to the React Native client.

If a feature isn't here, see the [Backports](/Aliucord/#backports) page in case it already exists as a plugin or it's already built-in.

|Feature|Notes|
|-|-|
|Managing join requests|Managing join requests|
|Family center|Family center|
|In-game friends|In-game friends|
|Security keys|Security key to login|

# UI

### How to get modern Discord interface (UI) in Aliucord {#new-ui}

Aliucord uses an old Discord version, so it can't look exactly the same, but you can get close with [Fixes](#fixes). Turn these on in its settings:

- **Modern layout** (Layout tab): newer Discord's look for the channel list, chat box, menus, profiles, activities and the bar at the bottom. Each one has its own switch. It's experimental, so some things may look wrong.
- **Newer icons** (Layout tab): newer Discord's icons in the whole app. Needs a restart.
- **New themes** (Backports tab): newer Discord's Light, Ash, Dark and Onyx themes, and the Nitro gradient ones. Pick one in Appearance.
- **Square server icons**, **Newer forwarded messages** and **No gap above attachments** (Layout tab): smaller changes that also make it look newer.

For newer Discord's font too, use the [DiscordRN Dark](https://discord.com/channels/811255666990907402/824357609778708580/1396601756187885659) or [Discord Midnight](https://discord.com/channels/811255666990907402/824357609778708580/1400698799600570398) theme, which also have their own colors, and BetterFontScale with 16.5 size.

Alternatively, you can search for another modified Discord client that uses the new version instead of the old one [here](https://github.com/Discord-Client-Encyclopedia-Management/Discord3rdparties).

### Why does Aliucord use an old Discord version? {#old-ui}

1. The new Discord app is React Native while the Discord version that Aliucord uses (126.21) is Kotlin. React Native is a framework for building apps using JavaScript, which is not as performant as Kotlin code. Discord's React Native version is known to have performance issues, especially on lower-end devices, because the app has been ported from iOS over to Android.

2. Everything would need to be rewritten, wasting time, considering how bad the new Discord version is.

3. Aliucord developers don't like to work with the new one. [Notice from the AliucordRN repository](https://github.com/Aliucord/AliucordRN#-notice-)

4. If Aliucord ceases to exist, there wouldn't be any active clients using the good old Discord version. [Bluecord situation](https://github.com/user-attachments/assets/11f4b1cc-e786-4c74-a6a6-3a55dc7c26f0)

5. Features from new Discord versions can be backported to the old one, and [many already have been](https://yutaplug.github.io/Aliucord/#backports). [What does backporting mean?](https://en.wikipedia.org/wiki/Backporting)

6. Modded clients for the new Discord version already exist, such as [Kettu/Rain](https://raincord.dev).

# Sounds

**How to use StartupSound & NoticeSound plugins**

**GitHub:**
  - Create a GitHub account
  - Create a repo (make sure it's public)
  - Click add file and upload the sound
  - Once uploaded, click its name
  - Hold `View raw` and copy the address
  - Paste the link into the plugin

**Locally:**
  - Install [this file manager](https://play.google.com/store/apps/details?id=me.zhanghai.android.files) & open it (or any file manager that lets you copy file paths)
  - Find the sound file
  - Click the 3 dots next to it & press `Copy Path`
  - Go to the plugin settings & paste it
  - Add `file://` at the start
  - Final result should be `file:///storage/emulated/0/Example/Example.mp3`

# <span id="theming"></span>Making themes {#making-themes}

<nav class="theme-topics" aria-label="Making themes topics">
  <details name="theme-topics">
    <summary>Background and font</summary>
    <a href="#how-to-set-a-custom-background">Custom background</a>
    <a href="#how-to-set-a-custom-font">Custom font</a>
    <a href="#why-does-my-background-image-not-work">Background not working</a>
    <a href="#how-to-make-the-background-work-with-full-transparency">Full transparency</a>
  </details>
  <details name="theme-topics">
    <summary>Start a theme</summary>
    <a href="#first-theme">Your first theme</a>
    <a href="#theme-file">The theme file</a>
    <a href="#color-formats">How to write a color</a>
  </details>
  <details name="theme-topics">
    <summary>Parts of a theme</summary>
    <a href="#theme-manifest">Manifest</a>
    <a href="#theme-background">Background picture</a>
    <a href="#theme-links">Links and files</a>
    <a href="#theme-fonts">Fonts</a>
    <a href="#theme-sounds">Sounds</a>
    <a href="#theme-icons">Icons</a>
  </details>
  <details name="theme-topics">
    <summary>Colors</summary>
    <a href="#simple-colors">Simple colors</a>
    <a href="#theme-colors-backgrounds">Backgrounds</a>
    <a href="#theme-colors-text">Text and icons</a>
    <a href="#theme-colors-accent">Accent</a>
    <a href="#theme-colors-other">Spoilers and status</a>
    <a href="#theme-colors-light">Light theme</a>
    <a href="#drawable-tints">Drawable tints</a>
  </details>
  <details name="theme-topics">
    <summary>Use and share</summary>
    <a href="#theme-layers">More than one theme</a>
    <a href="#sharing-themes">Sharing your theme</a>
    <a href="#theme-problems">Something doesn't change</a>
  </details>
</nav>

How to set your own background and font, and everything a theme can change. This is written for the [Themes](#themes) plugin. Themes made for the old Themer plugin work in it too, and most of this page also goes for Themer. Where Themes can do more, it says **Themes only**.

<p class="tip-card"><strong>Tip</strong> Only want to use a theme someone else made? See <a href="#how-to-install-themes">how to install themes</a>.</p>

<p class="tip-card"><strong>Theme maker</strong> Rather click than write? <a href="/Aliucord/theme-maker/">Make your theme in the browser</a>, with a preview of the app and your background.</p>

**If the theme you are using doesn't work for you, you are likely not using the right transparency mode**

**Fixes' New themes option works together with the Themes plugin (Themes 1.0.11 and Fixes 1.2.26 or later): your custom theme's colors and background win, and New themes colors the rest. It stays off while the Themer plugin is enabled, and turning it on disables Themer.**

### How to set a custom background

First of all, you need to enable transparency in Themes plugin settings (chat, chat & settings). If you want full transparency, you need to use the [template](#how-to-make-the-background-work-with-full-transparency).

**ALLOWED HOSTS:** Locally (your own files), Discord, GitHub, GitLab, Imgbb, Imgur.

**Locally (Recommended):**
  - Go to Themes plugin settings → your theme → `Background`
  - Tap the folder icon on the right of the `url` field
  - Pick the image/gif from your gallery or file manager
  - The field gets filled in automatically

**Discord:**
  - Send the image/gif in any channel or DM
  - Open it, tap the 3 dots & copy the link
  - Go to Themes plugin settings → your theme → `Background` & paste it in the `url` field
  - Discord links expire, but the plugin renews them automatically. Don't delete the message, or the background will stop working

**GitHub:**
  - Create a GitHub account
  - Create a repo (make sure it's public)
  - Click `Add file` and upload the image/gif
  - Once uploaded, click its name
  - Hold the image and copy the address
  - Go to Themes plugin settings → your theme → `Background` & paste it in the `url` field

### How to set a custom font

First of all, you need to enable the `Custom fonts` option in Themes plugin settings.

**Locally (Recommended):**
  - Go to Themes plugin settings → your theme → `Fonts`
  - Tap the folder icon on the right of the field marked with an asterisk (`*`)
  - Pick the font file (`.ttf` or `.otf`) from your file manager
  - The field gets filled in automatically

**GitHub:**
  - Create a GitHub account
  - Create a repo (make sure it's public)
  - Click `Add file` and upload the font
  - Once uploaded, click its name
  - Hold `View raw` and copy the address
  - Go to Themes plugin settings → your theme → `Fonts` & paste it where the asterisk is

**Note:** If the font you want is already uploaded in some repo, you can just copy the raw link, no need to make your own repo. Discord links to a sent font file work too.

### Why does my background image not work

- You didn't enable transparency
- You enabled full transparency which doesn't work without the template
- You are using a Discord link and the message with the image was deleted
- You are using an outdated Themes version which doesn't support Discord links
- The URL is incorrect

### How to make the background work with full transparency

- Download the <a href="/Aliucord/assets/full-transparency-background-template.json" download>template</a> ([source](https://github.com/OasisVee/theme-templates/blob/main/full-transparency-background-template.json))
- Move the downloaded `.json` to your `Aliucord/themes` folder using a file manager & restart Aliucord if it was open
- Go to Themes plugin settings, enable full transparency & enable the theme
- Go inside the theme settings → `Background` & pick the image/gif with the folder icon (or paste its url)
- Press back, press the save button & restart Aliucord

### Your first theme {#first-theme}

1. Set Discord's own theme to Dark (User Settings → Appearance). Nearly all themes are made for it.
2. Go to Themes plugin settings, tap `New theme` and give it a name.
3. Turn the theme on, then tap the pencil next to it.
4. Open `Simple colors`, add `background` and pick a color.
5. Add `background_secondary` and `accent` the same way.
6. Go back and tap `Save`. The changes show right away.

Those three colors already change most of the app. Use the lists below for the rest, or the [theme maker](theme-maker/): click a part of the app there and it shows the name and lets you pick a color.

### The theme file {#theme-file}

A theme is one `.json` file in the `Aliucord/themes` folder. The editor writes it for you, but you can also change it in a text editor and then tap `Reload themes`. This is a small theme with every part in it. All parts are optional.

```json
{
    "manifest": {
        "name": "Night Sea",
        "author": "you",
        "version": "1.0.0"
    },
    "background": {
        "url": "https://i.imgur.com/example.png",
        "overlay_alpha": 120,
        "blur_radius": 4
    },
    "fonts": {
        "*": "https://github.com/you/fonts/raw/main/font.ttf"
    },
    "raws": {
        "mute": "file:///storage/emulated/0/Sounds/mute.mp3"
    },
    "simple_colors": {
        "accent": "#4FC3F7",
        "background": "#0F1A24",
        "background_secondary": "#0A121A"
    },
    "colors": {
        "primary_dark_200": "#E3F2FD"
    },
    "drawable_tints": {
        "ic_status_online_16dp": "#4FC3F7"
    },
    "icons": {
        "ic_gift_24dp": "ic_compass"
    }
}
```

| Part | In the editor | What it does |
| --- | --- | --- |
| `manifest` | Manifest | The theme's name, author and updates |
| `background` | Background | A picture or GIF behind the app |
| `fonts` | Fonts | Replaces Discord's fonts |
| `raws` | Sounds | Replaces Discord's sounds |
| `simple_colors` | Simple colors | Eight colors that each change many things at once |
| `colors` | Colors | Discord's colors one by one |
| `drawable_tints` | Drawable tints | Gives an icon or shape one color |
| `icons` | Icons | Swaps an icon for another picture (**Themes only**) |

### How to write a color {#color-formats}

| Format | Example | Notes |
| --- | --- | --- |
| Number | `-15787484` | What the editor and Themer save |
| `#RRGGBB` | `"#0F1A24"` | **Themes only**. `#RGB` works too |
| `#AARRGGBB` | `"#800F1A24"` | **Themes only**. The first two characters are how solid it is: `00` is invisible, `80` is half see-through, `FF` is solid. `#ARGB` works too |
| Material You | `"system_accent1_300"` | Follows the phone's wallpaper, on Android 12 and newer |

A Material You name is `system_`, then `accent1`, `accent2`, `accent3`, `neutral1` or `neutral2`, then a shade: `0`, `10`, `50`, `100`, `200` and so on up to `1000`. `0` is the lightest and `1000` the darkest. The editor can't pick these, so add them in the file.

If your theme should work in Themer too, only use numbers and Material You names.

### Manifest {#theme-manifest}

| Name | What to put in |
| --- | --- |
| `name` | The name people see in the list |
| `author` | You |
| `version` | Numbers with dots, like `1.0.0` |
| `license` | Optional, shown next to the author |
| `updater` | Optional, a direct link to the newest version of the file |

**How updates work:** put your theme on GitHub and use its `raw.githubusercontent.com` link as the `updater`. When you change the theme there, raise its `version` too. Everyone who has the theme on gets the new one the next time Aliucord starts, or with `Check for updates`.

### Background picture {#theme-background}

| Name | What it does | Values |
| --- | --- | --- |
| `url` | The picture or GIF | A link or a file on your phone |
| `overlay_alpha` | How much the picture is darkened, so text stays readable | `0` (not at all) to `254`, and `150` if you leave it out. `255` turns the picture off |
| `blur_radius` | How blurry it is | `0` (sharp) to `25`. Doesn't work on GIFs |

Where it shows is up to each user, with `Background transparency` in Themes plugin settings:

| Mode | Where the picture is |
| --- | --- |
| None | Nowhere |
| Chat | Behind the messages |
| Chat & Settings | Also behind the settings pages. GIFs only show in the chat |
| Full | Behind the whole app |

**For Full, your colors have to be see-through**, or they cover the picture. The easiest way is `background` set to `#00000000` and `background_secondary` to something like `#25000000`. Say in your post which mode your theme is made for.

For the steps to add a picture, see [how to set a custom background](#how-to-set-a-custom-background).

### Links and files {#theme-links}

Pictures, fonts, sounds and icons can be a file from your phone (`file:///storage/emulated/0/...`) or an `https` link on one of these sites:

- `github.com`, `raw.githubusercontent.com`
- `gitlab.com`
- `i.imgur.com`
- `i.ibb.co`
- `cdn.discordapp.com`, `media.discordapp.net` (Themes renews them when they expire, so keep the message)

Files from your phone only work for you, so use links in a theme you share.

### Fonts {#theme-fonts}

`*` replaces every font, and is all most themes need. To change only some of the text, use Discord's own font names:

| Name | Used for |
| --- | --- |
| `whitney_medium` | Normal text |
| `whitney_semibold` | Names, titles and buttons |
| `whitney_bold` | The boldest text |
| `ginto_regular`, `ginto_medium`, `ginto_bold` | Discord's headline font |
| `sourcecodepro_semibold` | Code |
| `roboto_medium_numbers` | A few numbers |

A font set by name wins over `*`. Fonts have to be `.ttf` or `.otf`, and only show with `Custom fonts` on in Themes plugin settings.

### Sounds {#theme-sounds}

They only play with `Custom sounds` on in Themes plugin settings.

| Name | When it plays |
| --- | --- |
| `call_ringing` | Someone calls you |
| `call_calling` | You call someone |
| `user_join`, `user_leave`, `user_moved` | Someone joins, leaves or is moved in a voice channel |
| `mute`, `unmute` | You mute or unmute yourself |
| `deafen`, `undeafen` | You deafen or undeafen yourself |
| `stream_started`, `stream_ended` | A stream starts or ends |
| `stream_user_joined`, `stream_user_left` | Someone starts or stops watching |
| `reconnect` | The call reconnects |

These need Themes 1.0.15 or newer, and Newer call sounds turned on in Fixes:

| Name | When it plays |
| --- | --- |
| `camera_on`, `camera_off` | You turn your camera on or off |
| `disconnect` | You leave a call. Without it, your theme's `user_leave` plays |
| `activity_launch`, `activity_end` | An activity starts in your call, or yours ends |
| `activity_user_join`, `activity_user_left` | Someone joins or leaves your activity |

### Simple colors {#simple-colors}

Start with these. You can change single things afterwards in `colors`, which wins over them.

| Name | What it changes |
| --- | --- |
| `accent` | Discord's purple-blue: buttons, links, mentions, switches and the text cursor |
| `background` | The chat, the channel list, the member list, the bottom bar, most of a profile and most pages |
| `background_secondary` | The server list, the chat box, text fields, embeds, the top of profiles, the open channel, the status bar and hidden spoilers |
| `mention_highlight` | Messages that mention you. Use a see-through color, or it's hard to read them |
| `active_channel` | The open channel in the channel list |
| `statusbar` | The status bar at the top of the screen |
| `input_background` | Text fields |
| `blocked_bg` | Messages from people you blocked |

### Colors: backgrounds {#theme-colors-backgrounds}

These are for Discord's Dark theme.

| Name | What it changes |
| --- | --- |
| `primary_dark_600` | The chat, the member list, server folders, the boxes in profiles and most pages |
| `primary_dark_630` | The channel list, the bars at the top, profiles below their top part, reactions, newer bot messages, and embeds without `primary_700` |
| `primary_dark_660` | The chat box |
| `primary_dark_700` | The server list, the top of profiles, text fields, the cover of pictures marked as a spoiler and other dark areas |
| `primary_700` | Embeds, the DMs button and the status bar |
| `primary_dark_800` | The bottom bar and floating menus |
| `primary_630` | Code and code blocks |
| `primary_660` | The border of code blocks |

For embeds and the DMs button, `primary_700` and `background_secondary` win over `primary_dark_630`. The channel list and the server list only listen to the names with `dark` (`background` and `background_secondary` set those for you).

### Colors: text and icons {#theme-colors-text}

| Name | What it changes |
| --- | --- |
| `white_500` | Titles, names without a role color, unread channels and the open tab's icon |
| `primary_dark_200` | Messages and other normal text |
| `primary_dark_300` | Most icons (chat box, bottom bar, menus), headings in lists and settings, switches that are off, and the smaller text under titles |
| `primary_dark_330` | Faint text: times, "(edited)" and hints in the chat box and search boxes |
| `primary_dark_360` | Channels and categories |
| `primary_dark_400` | What people are doing, in the member list |
| `uikit_settings_item_text_color_dark` | The rows in the settings |
| `uikit_settings_item_text_color_light` | Muted channels, gray buttons, and thin lines like the ones next to replies |

### Colors: accent {#theme-colors-accent}

| Name | What it changes |
| --- | --- |
| `uikit_btn_compound_color_selector_light` | Buttons, the send button, the BOT tag, tips and the bar that counts new messages |
| `uikit_btn_compound_color_selector_dark` | Switches that are on, picked options and the text cursor |
| `brand_new` | The line next to messages only you can see, and a few other small parts |
| `brand_new_500` | The tag on AutoMod's messages |
| `brand_new_360` | The @ button when you reply, while it's on |
| `brand_new_260` | The text of mentions |
| `brand_500_alpha_20` | Behind mentions, and behind reactions you added |
| `brand_new_560` | The border of reactions you added |
| `link` | Links, in messages and most other places |
| `link_500` | A few other links, like on the login page |

### Colors: spoilers and status {#theme-colors-other}

| Name | What it changes |
| --- | --- |
| `primary_300` | **Hidden spoilers** in text |
| `black_alpha_10` | Spoilers you tapped |
| `primary_600` | Hidden spoilers in the popup for new messages, and the corners of servers in an open folder |
| `uikit_btn_bg_color_selector_red` | Ping badges, errors, red buttons and the "new messages" line |
| `uikit_btn_bg_color_selector_green` | Green buttons, the online dot, and things that are live |
| `status_yellow_500` | Warnings, and the line next to messages that mention you |

**Good to know:**
- `primary_300` also colors role names that have no color of their own.
- Many of Discord's colors have several names, like `primary_dark_600` and `primary_600`, and usually only one of them reaches most of the app. If a name seems to do nothing, try one from these lists instead.
- The full list has hundreds of names. The editor shows them all, with Discord's color next to each, and has a search box.

### Colors in the Light theme {#theme-colors-light}

Discord's Light theme uses other names, so a theme made for Dark changes little there. The most important ones:

| What it changes | Dark | Light |
| --- | --- | --- |
| Chat, member list, server folders and most pages | `primary_dark_600` | `white_500` |
| Bar at the top of a chat | `primary_dark_630` | `white_500` |
| Channel list | `primary_dark_630` | `status_grey_130` |
| Bottom bar | `primary_dark_800` | `status_grey_130` |
| Embeds, DMs button and status bar | `primary_700` | `primary_light_200` |
| Chat box | `primary_dark_660` | `status_grey_160` |
| Server list | `primary_dark_700` | `status_grey_200` |
| Titles and unread channels | `white_500` | `status_grey_900` |
| Messages | `primary_dark_200` | `status_grey_700` |
| Icons | `primary_dark_300` | `status_grey_600` |
| Faint text | `primary_dark_330` | `status_grey_560` |
| Channels | `primary_dark_360` | `status_grey_530` |
| Muted channels | `uikit_settings_item_text_color_light` | `status_grey_300` |
| Links | `link` | `link_light` |
| Switches | `uikit_btn_compound_color_selector_dark` | `uikit_btn_compound_color_selector_light` |
| The rows in the settings | `uikit_settings_item_text_color_dark` | `uikit_settings_item_text_color_light` |
| Code | `primary_630` | `white_1` |
| Hidden spoilers in text | `primary_300` | `primary_700` |
| Pictures marked as a spoiler | `primary_dark_700` | `primary_dark_300` |
| Spoilers you tapped | `black_alpha_10` | `white_alpha_10` |

In the Light theme, `white_500` is also the text on buttons, so a dark color there makes both dark.

### Drawable tints {#drawable-tints}

This paints an icon or shape in one color.

| Name | What it is |
| --- | --- |
| `ic_status_online_16dp` | Online |
| `ic_status_idle_16dp` | Idle |
| `ic_status_dnd_16dp` | Do Not Disturb |
| `ic_status_invisible_16dp` | Offline |
| `ic_status_streaming_16dp` | Streaming |
| `drawable_voice_user_background_speaking` | The ring around someone who's talking |
| `drawable_overlay_channels_selected_dark` | The open channel |
| `drawable_open_folder_dark` | Behind an open server folder |
| `drawable_button_grey` | The button for unread channels in the channel list |
| `drawable_flex_input_bg` | The chat box |
| `ic_nitro_rep` | The Nitro icon in the settings |

**A tint does nothing on some icons.** Discord colors those itself, like the ones in the bottom bar and the chat box. Change `primary_dark_300` in `colors` for them.

### Icons (Themes only) {#theme-icons}

Swaps an icon for a picture (PNG, JPEG or WebP, or the first frame of a GIF) or for another of Discord's icons. They only show with `Custom icons` on in Themes plugin settings.

```json
"icons": {
    "ic_tab_friends": "https://i.imgur.com/example.png",
    "ic_gift_24dp": "ic_compass",
    "ic_emoji_24dp": {
        "url": "https://i.imgur.com/example.png",
        "keep_colors": true
    }
}
```

Discord paints most icons in one color, also yours. With `keep_colors` your picture keeps its own colors. For one of Discord's icons, write `drawable` instead of `url`.

| Name | Where it is |
| --- | --- |
| `ic_tab_home`, `ic_tab_friends`, `ic_tab_search`, `ic_tab_mentions` | Bottom bar |
| `ic_guild_list_dms_24dp` | The DMs button above the servers |
| `ic_add_24dp`, `ic_gift_24dp`, `ic_emoji_24dp`, `ic_send_24dp` | Chat box |
| `ic_channel_text`, `ic_channel_text_locked`, `ic_channel_text_nsfw` | Text channels |
| `ic_channel_voice`, `ic_channel_voice_locked` | Voice channels |
| `ic_channel_announcements`, `ic_channel_forum` | Announcement and forum channels |
| `ic_thread`, `ic_thread_locked`, `ic_thread_nsfw` | Threads |
| `ic_rules_channel` | The rules channel, with [Fixes](#fixes)' new icon for it |
| `ic_reply_24dp`, `ic_edit_24dp`, `ic_copy_24dp`, `ic_pin_24dp`, `ic_delete_24dp` | The menu when you hold a message |

### Using more than one theme {#theme-layers}

You can turn on several themes at once. Where two change the same thing, the later one in the list wins. Hold a theme to move it. So you can keep colors, fonts and icons in separate small themes and mix them.

### Sharing your theme {#sharing-themes}

1. Hold your theme in the list and tap `Copy file path` to find the file.
2. Check that it has no files from your phone in it, only links.
3. Send the `.json` in `#themes` on the [Aliucord server](https://discord.gg/EsNDvBaHVU), with a screenshot and the transparency mode it needs.

Anyone can then hold your message and tap `Install`.

### Something doesn't change {#theme-problems}

- **Look at `Status`** at the bottom of Themes plugin settings. It lists misspelled names, wrong values and files that couldn't be loaded.
- **Discord isn't on Dark:** the Light theme needs [other names](#theme-colors-light).
- **The Themer plugin is still on:** turn it off, or both change the colors.
- **Another theme is on** and wins.
- **It still has the old look:** force stop Aliucord and clear its cache. Your themes stay.

# UserPFP and BG

Both are built into [Fixes](#fixes), so you don't need the separate UserPFP and UserBG plugins anymore: Fixes replaces them. Only people who use UserPFP or UserBG, with Fixes or another mod, see your picture or banner.

### UserPFP
- Turn on **UserPFP avatars** in Fixes' settings, in the **Other** tab under **Fake Nitro**
- Join the [UserPFP server](https://discord.gg/userpfp-1129784704267210844)
- Read `#avatar-rules` before proceeding
- Go to `#request-here` and use the `/request` command
- Add the gif you want
- When it's accepted, open the option's settings (the cog next to its switch) and tap **Check for yours**, then open your profile

Pictures only show in profiles at first. To see them in chat, the member list and DMs too, turn on **Also outside of profiles** in the same settings (it uses more data and can lag).

### UserBG
- Turn on **UserBG banners** in Fixes' settings, in the **Other** tab under **Fake Nitro**
- Join the [UserBG server](https://discord.gg/ECg96KZ3Fh)
- Read `#usrbg-guide` before proceeding
- Use the `/bg` command in any channel that you can type in
- Add the image/gif you want
- Check `#userbg-log` to see if it has been accepted or not
- When it's accepted, open the option's settings (the cog next to its switch) and tap **Check for yours**, then open your profile

A banner from Nitro always shows instead of a UserBG one. The server and its guide can also be opened from the option's settings.

# How to logcat

**Note:** You will need a computer, if you don't have one, read [this](https://pastebin.com/pNhXwhrd) instead.

A logcat provides invaluable information about any errors that occurred in our app(s) or related errors
on your device for further debugging. (Do **NOT** apply **ANY** filters!)

You will need:
- A computer
- ADB installed ([Windows tutorial](<https://streamable.com/h0618w>))

1. Enable USB debugging in your phone's developer options
2. Run the following command in a terminal (cmd for Windows): `adb logcat -c`
3. If you have not previously authorized adb on your phone, open it now and authorize your pc
4. Now open Aliucord and reproduce the issue
5. Run the following command now: `adb logcat -d > logcat.txt`
6. The generated logcat will be in your user home directory

# Themer Fixer

If you are on an AOSP-based ROM / Custom ROM and you have issues with Themer not theming some components properly, and you have root access, you can try this method. It works for full transparency and no transparency.

### Requirements

- [LSPosed/Vector](https://github.com/JingMatrix/Vector/releases)
    - Vector needs a Zygisk implementation to work
- [Discord Themer](https://github.com/Aliucord/DiscordThemer/releases)
- Aliucord Themer plugin

### Steps

1. Install the Themer plugin in Aliucord and install and enable a theme.
2. Install Discord Themer. You need LSPosed for it to work, so install it too.
3. Enter LSPosed and enable Discord Themer in Modules.
4. Select Aliucord.
5. [Download this file](https://github.com/WhenFreedom/Themes/releases/download/v1.0.1/ThemerFixer.json) 
6. Go to Discord Themer and enable Advanced Settings, then press Load Settings and select the json file you downloaded.
7. Restart Aliucord

### It doesn't work!

In case it didnt work you may want to try to do the following:

1. Enter Discord Themer and enable Force Disable Module.
2. Tap on Colors. 
3. Search for "primary" in the search bar
4. Scroll until you see strings with "(i)" next to them.
5. Make each of these strings transparent by clicking on the color and sliding the transparency bar.
6. Make sure these listed strings are transparent:
    - primary
        - primary_500
        - primary_600
        - primary_630
        - primary_660
        - primary_700
        - primary_800
    - primary_dark
        - primary_dark_600
        - primary_dark_630
        - primary_dark_660
        - primary_dark_700
        - primary_dark_800
    - brand
        - brand_500
    - brand_new
        - brand_new
        - brand_new_500
7. Go back and disable Force Disable Module.
8. Disable Advanced Settings and re-enable it.
9. Restart Aliucord.

# My plugins

### BetterMessageLogger
Better version of MessageLogger with additional options. Also includes options from SimpleMessageLogger. 
It disables MessageLogger and SimpleMessageLogger when Aliucord starts, since it replaces them. They stay in your plugin list.

- **Edit history:** shown in chat and in the message menu (long-press the message). The settings can keep it to only one of them.
- **Ignore places:** long-press a server, category, channel or thread and pick **Message Logger**. A category covers its channels, and a channel its threads.
- **Dashboard** (top of the settings): browse and search the logged messages, with their Markdown. Tap one to jump to it, copy it, show its spoilers or remove it from the log.
- **Deleted images and videos:** saved ones still show in chat, and download like any other. Discord often deletes the files before they can be saved, so turn on **Pre-download media** in the settings to save them as messages arrive (uses extra data).
- **Tag color and Text color:** picked with Discord's own color picker.
- **Hide Message:** hides any message from its long-press menu. Off by default, turn it on in the settings.
- **Other accounts:** also logs the accounts you pick there, without switching to them. Off by default.
  - The accounts have to be saved in **Account switcher** of Fixes.
  - Covers DMs, group chats and servers with up to 250 members, and only messages that arrive while Discord is open.
  - Set **Keep logs** to **Across restarts** to still have the logs after switching accounts.
  - It keeps a second connection to Discord open, which uses more battery and data. The account may show as online, and Discord could log it out or flag it.
- **Import database** (bottom of the settings): adds another log to yours, like the `BetterMessageLogger.db` in the Aliucord folder of your old phone, or the log of the MessageLogger plugin (from this phone, or its exported `message_logger.db`). Messages you already have are not doubled, and places and people you ignore are left out. Saved images and videos are not part of it.

### Fixes
Fixes what's broken in Discord 126.21 and backports features from newer Discord.

- **Essential** options are on by default.
- **Backports**, **Other** and **Layout** options are off until you turn them on (except Fixes in settings, Reactions sheet and, on tablets, Tablet layout).
- Many options replace a separate plugin, so you don't need both.

<details markdown="1">
<summary>Choosing backports after installing or updating</summary>

A popup asks which backports you want. Switch on the ones you want and tap **Save**.

- **Select all:** picks all or none.
- **Later:** asks again next time.
- **Don't ask again:** closes the popup without changing anything. It never comes back, not even for new backports.
- **When updating:** the backports you were using are already picked, and ones whose plugin you kept stay off, so Save keeps your plugins.
- **New backports:** when an update brings some, the popup shows up again with just those.
- **Replaced plugins:** turning on a backport disables the plugin it replaces, or uninstalls it if you tick the box.

</details>

<details markdown="1">
<summary>Plugins that Fixes replaces</summary>

Options that replace a plugin say "Replaces" and its name in bold. An option stays off while the plugin it replaces is enabled, and turning the option on in the settings disables that plugin.

After installing Fixes and restarting, a dialog lists the plugins it can replace. Switch on the ones to replace (all are off at first) and tap **Disable**.

- **Disabled plugins:** stay in your plugin list, and you can turn them back on.
- **Uninstall instead of disabling:** tick it to delete them instead.
- **Cancel:** asks again next time.
- **Don't ask again:** keeps them all and never shows the dialog at startup again, even when an update replaces more plugins.
- **Plugins you keep:** aren't asked about again unless you reinstall them. While any are still enabled, a warning under the settings tabs opens the same dialog.
- **Uninstall replaced plugins** (behind the filter button): turning on an option uninstalls the plugin instead of disabling it, and the dialog starts with uninstalling picked.
- **Remove all replaced plugins** (red button at the top of the settings): uninstalls every installed plugin Fixes replaces, after a warning listing them, and turns on the options that replace them.
- **Get replaced plugins back** (behind the filter button): lists every plugin Fixes replaces, with a switch to use the plugin instead. The option in Fixes is turned off for you, and a plugin that isn't installed is downloaded again, except for some that aren't offered anywhere anymore.

</details>

<details markdown="1">
<summary>Finding your way around the settings</summary>

- **Tabs:** Essential, Backports, Other and Layout, where every option can be turned on or off.
- **Search box:** above the tabs, finds any option.
- **Filter button** (top right): shows all, only enabled or only disabled options. It can also list the newest options first, hide the category bar while you search, have each category open where you left it, and reset your "Don't ask again" answers.
- **Changelog button** (next to the filter): shows what's new in each version.
- **Logs tab:** shares the app's log or saves it to Downloads, to send when something doesn't work. Your phone, versions, options and plugins are at the top. Tokens, passwords, emails, link parameters and IP addresses are hidden from shared logs.

</details>

**All options:**

<details markdown="1">
<summary>Essential</summary>

- **GitHub updater:** updates Aliucord and your plugins straight from GitHub, so new versions show up right away, and fixes plugins asking to restart over and over. Replaces RawGitHubUpdater.
  - A popup at the top of the app lists updates: tap it to update, or swipe it away. After the restart it shows what changed.
  - It checks on startup and every 12 hours after that. "Check again" in the Updater changes how often.
  - You can get a phone notification, turn the popups off, pause updates on mobile data, or ignore plugins you don't want updates for.
  - Tap an up-to-date plugin, or "What's new" on the Aliucord card, to see the changelog with release dates. After updating several plugins at once, it shows which version each change is from.
- **Voice and video calls:** makes calls, voice channels, camera video and screen sharing work again, with the end-to-end encryption (DAVE) Discord now requires. Replaces DaveVoice. Don't use it together with Awoocord's VoiceE2EE.
  - **Soundboard:** hear and play sounds (other servers' sounds need Nitro). You can mute it, change its volume, or mute one person's sounds.
  - **Voice Changer:** higher, deeper, robot, radio and echo voices in the call controls, with a switch to hear yourself.
  - **Screen sharing:** pick Default, Performance or High Quality, and whether to share the app's audio (Android 10 and newer). "Advanced screen share quality" lists every resolution (480p to 1440p, or your screen's own) and frame rate (15, 30 or 60 FPS) instead.
  - **Pinch to zoom:** into a camera or screen share that fills the call screen (Android 7 and newer).
  - **Swipe down to close the call screen:** you stay in the call, and see the app behind it while you swipe. You can turn it off in the options.
  - **While you share your screen:** tap Show All Participants to see the others and watch their streams, without ending yours.
  - **Voice overlay:** its menu shows everyone in the call, with buttons to deafen and to share your screen. "Voice overlay buttons" in the options picks which buttons it has.
  - **Voice channel statuses:** show in the channel list and in calls. Tap the channel name at the top of a call to set one.
  - **Microphone in calls:** choose what others hear you through: your phone's own microphone, a wired headset's or a USB one (Android 6 and newer). You can change it during a call.
  - **Off by default:** "Ask before turning on the camera", "Swipe up for voice settings", "Fill the screen when sideways", "Floating camera window" (a small window with someone's camera after you leave the call screen) and "Sync who you mute" (across your devices).
  - Its options are in Discord's Voice & Video settings too.
  - Type /davevoice in a call to see its status and the privacy code.
- **Font scaling:** fixes the font scaling option in Appearance not changing the size of text. Replaces FontScaleFix.
- **Friend requests:** fixes sending friend requests by username and accepting friend requests. Replaces FriendFix and FriendRequestFix.
- **Settings:** fixes who can send you friend requests (Privacy & Safety) and the options in Text & Images and Accessibility, like playing GIFs and animated emojis, not saving or going back after a restart. Replaces SettingsFix.
- **Message links:** opens message, channel, forum post and server links in Aliucord instead of the browser, opens messages in threads and forum posts that aren't loaded yet, and fixes jumping to a message sometimes scrolling to the end of the chat instead. Replaces MessageLinkFix.
- **Mentioned users:** fixes mentions of users Discord hasn't loaded yet showing as @invalid-user. They show the user's server nickname or display name, and users that don't exist anymore show as @unknown-user. Replaces ValidUser.
- **Search history:** fixes cleared search history coming back after an app restart. Replaces SearchHistoryFix.
- **Gap above search results:** no more empty space between the search box and the results or suggestions when you search messages.
- **Server sheet:** fixes the server sheet sometimes opening scrolled down, with its buttons over the banner, or see-through. Replaces ServerSheetFix.
- **Server nickname:** fixes not being able to change your server nickname without Nitro. Replaces ServerNicknameFix.
- **Server settings:** fixes the bans list and audit log not loading in server settings, long bans lists taking a while to show, and invites with newer durations (like 30 days) not showing or counting down (they showed 00:00:00:00). Integrations lists the server's bots and apps: tap one to see its description and who added it, or to remove it. Its Command permissions choose which roles, members and channels can use a bot's commands, all together or one by one (needs Manage Roles). Replaces ServerSettingsFix.
- **Delete server:** fixes deleting a server failing with "You are unauthorized to perform this request" when you have 2FA.
- **Server long press:** fixes holding a server or folder: its menu no longer closes by itself when you let go, and moving your finger after the menu opens drags it, instead of sliding the server list with the menu still open.
- **QR code login:** fixes logging in on a computer by scanning its QR code when your account has 2FA or asks for your password. Replaces QRCodeLogin.
- **Safe login:** Discord now cancels a token when another app than the one it was made for uses it, like one copied from a browser, which can log you out on all your devices. This warns you before you log in with a token, and adds "Log in with QR code" to the login screen: scan it with the official Discord app, or open it in the one on the same phone, and approve the login there.
- **Message width:** lets embeds and stickers use the full chat width, so you can long-press beside them like other messages. Replaces MessageWidthFix.
- **GIF downloads:** fixes downloading GIFs from Tenor, Klipy and Giphy. Replaces GifDownloadFix.
- **GIF sticker animation:** makes GIF stickers follow the sticker animation setting in Text & Images instead of always animating.
- **GIF picker animation:** makes the GIF picker follow "Automatically play GIFs" in Accessibility, including the category previews: with it off, GIFs in the picker stay still instead of all playing at once, and one plays when you touch it.
- **Sticker picker animation:** makes the sticker picker follow "Sticker animation" in Text & Images: set it to animate on interaction or never, and stickers in the picker stay still.
- **Markdown while typing:** shows Markdown in the chat box as you type, like Discord on desktop: bold, italics, underline, strikethrough, code, spoilers, headings and links (in the link color, also [text](link)), with the formatting characters faded. Escaped characters (like \*this\*) stay plain. Replaces BetterMarkdown.
- **Media access:** fixes "Media access denied" when picking a file or picture (like a new profile picture) while the camera permission is off.
- **Attachment previews:** fixes the preview of a file you add to a message (like a .zip) sometimes showing an image you added before.
- **Videos loading forever:** fixes some videos (often tall, high-resolution screen recordings) never starting to play, by trying the phone's other video decoders when the first one can't play them, like newer Discord.
- **Slow uploads and downloads:** fixes uploads and media loading very slowly on networks without IPv6, where the app first waited for IPv6 connections to time out before using IPv4.
- **Screen refresh:** fixes the app reloading and jumping back to the start of the chat or settings after you close an image, a video or a settings page, on some phones.
- **Emoji menu:** tapping an emoji in a message opens its menu right away, not up to half a second later or after other popups.
- **Navigation bar color:** gives the bar with Android's back, home and recent apps buttons the color of the screen above it in dark themes, instead of a grey or bluish one. For Android 12 and later.
- **Reaction width:** makes reactions only as wide as their number needs. Some had an empty space after it, left from a longer number on another message.
- **Side panels on wide screens:** on tablets, unfolded phones and in landscape, the chat no longer turns grey and its images dark while the channel list or member list is open next to it, and the bar with the tabs swipes in from the side with the channel list instead of moving up over the chat box.
- **Age-restricted warning flash:** switching between servers no longer shows the age-restricted channel warning for a moment when you already agreed to it.
- **Plugin menus:** fixes menus and popups from plugins doing nothing after you open and close another screen, like settings, search or an image.
- **Keyboard in read-only channels:** stops the keyboard from opening in channels you can't send messages in, like after holding a message.
- **Edited messages:** shows edits right away, including your own and in channels opened at an older message (like a pinned message), instead of only after the chat refreshes or the app restarts. Replaces FixEditUpdates.
- **Typed text when editing:** editing a message no longer deletes what you were typing: it's back in the chat box once you send or cancel the edit.
- **Copy text:** "Copy Text" copies messages as they were written, with their Markdown, mentions and emojis, instead of the plain text you see. Replaces CopyWithMarkdown.
- **Emojis with the same name:** fixes typed emojis like :Cat: being sent as text when another emoji has the same name with other capitals (:cat:), or the same name as a built-in emoji. Replaces FixEmotes.
- **Full bios:** shows the whole About Me in profiles and the profile editor, instead of cutting it off after six lines. Replaces FullBio.
- **Swiping out of forum posts:** forum posts opened from their forum swipe to the channel list, like posts opened from the channel list.
- **Archived threads:** fixes archived threads showing as #deleted-channel after restarting the app, and not opening when tapped, also from search results. Inactive threads leave the channel list after the time in their archive settings, like newer Discord, unless they're unread, mention you or are open.
- **In-app notifications:** tapping a notification at the top of the screen (a message from a server or DM while you use the app) opens it, and they no longer close as soon as they show up with Battery saver or animations turned off. They show people's server nicknames, and the server's icon. AutoMod alerts say what was blocked and by which rule.
- **Plugins page filter:** adds All, Enabled and Disabled tabs under the search bar of Aliucord's Plugins page, to see only the plugins you have on or off.
- **Debug log:** Aliucord's Open Debug Log opens a debug log you can search, narrow down to warnings or errors, and share, save or copy with private data hidden. Tap an entry to see all of it. Replaces Logcat.
- **Tapping emojis and links:** fixes tapping an emoji, link or mention in a message opening the one next to it.
- **Role names in the member list:** fixes a renamed role keeping its old name in the member list until the app is restarted.
- **Slow member list:** members load sooner when you open or scroll a server's member list, mostly in large servers.
- **Copy message link:** replaces Share in the message menu with Copy Message Link, which copies the message's link like newer Discord. Replaces CopyUrlInsteadOfShare and MessageLinkContext.
- **Copy channel link:** adds Copy Link to the menu from holding a channel, a thread or a forum post, like newer Discord. Replaces CopyLinks.
- **Copied message:** fixes "Copied to clipboard" showing twice when you copy something on Android 13 and newer, where Android shows it too.
- **Plugin browser:** adds Browse Plugins to User Settings, to find, install, update and uninstall plugins from Aliucord's plugin repository without restarting. Replaces PluginRepo and PluginWeb.
  - Search, sort, or filter by status or developer.
  - Plugins you don't need because a Fixes option that's on does the same are hidden (a switch shows them).
- **Scroll position when loading older messages:** scrolling up in a long chat no longer jumps you down to messages you've already read when older messages load.
- **Creating threads:** create threads whenever you have the permission, also in read-only channels, where the Create button was missing, and posts in forums where answering in posts isn't allowed. Messages in threads follow the Send Messages in Threads permission, like Discord today.
- **Plugin install buttons:** adds an Install button under plugin zips and GitHub links to them in chat. Only works in the Aliucord server's plugin channels, unless "Install plugins from anywhere" is on.
- **Screen sharing prompt:** on Android 14 and newer, sharing your screen no longer asks "Share your screen with Aliucord?" again whenever you move around the app or turn your phone during the stream.
- **View raw messages:** adds Copy Raw and View Raw to the message menu, to copy or see a message as it was typed. View Raw also shows its data as JSON. Either can be hidden. Replaces ViewRaw.
- **New badges:** shows all of someone's badges on their profile, like Quest, Orbs and Account Age, plus Aliucord's own badges, instead of missing or blank ones. Replaces NewDiscordBadges and ModernNitroIcons.
- **View main profile:** adds View Main Profile to the ⋮ menu of a profile opened in a server, to see the person's own profile instead of their server profile.
- **Copy media:** replaces Share in the fullscreen viewer with Copy: tap to copy the link, hold to copy the picture or video itself. "Separate buttons" makes them two buttons. Replaces CopyInsteadOfShareImages and ImageToClipboard.
- **Theme settings shortcut:** if you have the Themer or Themes plugin, it shows up in the Aliucord section of User Settings, under Plugins, and opens its settings in one tap.
- **GIF loading spinner:** GIFs in the GIF picker that are still loading show a spinner instead of an empty box, and ones that couldn't load show a warning icon.
- **Klipy search label:** the GIF picker's search bar says Search Klipy instead of Search Tenor, since Discord's GIFs come from Klipy now.
- **Links with parentheses:** links that end in a parenthesis, like Wikipedia's, keep their last ")" instead of opening a page that doesn't exist, also in masked links ([text](link)), and links in <> (no embed) show as links instead of text with brackets.
- **Spoiler images:** hidden spoiler images get rounded corners like other images, and a cover exactly as big as the image (so small images aren't shown stretched). The blurred preview is the Blurred spoilers fix in the Layout tab.
- **Enable or disable all plugins:** adds Enable all plugins and Disable all plugins to the ⋮ menu of Aliucord's Plugins page, each after a confirmation listing the plugins it changes. Fixes and Aliucord's built-in plugins are left as they are, and plugins Fixes replaces stay off.
- **Server security alerts:** AutoMod's raid alerts and security messages show what happened, instead of "null" or "Message could not be loaded." Moderators can pause invites and DMs and mark a raid as resolved from the alert.
- **Display names in calls:** people in voice channels, calls and stages are shown by their display name when they have no server nickname, instead of their username, like everywhere else.
- **Deleted status still showing:** your custom status goes away on your profile and in the settings when you delete it, instead of staying until you restart.
- **Delete status button:** adds newer Discord's Delete status button to the custom status screen.
- **Custom emojis in your status:** a custom status with a server's emoji (Nitro) is saved the way newer Discord saves it, instead of leaving your status empty.
- **Joining servers with rules:** fixes "Oops! Looks like that didn't work" when joining a server that asks you to agree to its rules first. Complete now joins the server and opens it. In servers you're in, the chat box no longer turns into "You must complete a few more steps" while the app starts.
- **Emoji and sticker server icons:** scrolling the row of server icons at the bottom of the emoji and sticker pickers no longer closes the picker when your swipe is a bit slanted.
- **Reply previews:** replies to a GIF, an image or video link, or a forward of one say "Tap to see attachment" above them instead of nothing. Tapping a reply to someone you blocked tells you to unblock them first, like newer Discord, instead of jumping to a wrong message, channel or server. Tapping a server tag in the line above a reply jumps to the message, like the rest of the line. Replies no longer change to "Message could not be loaded" when the app has been open for long. "Jump to blocked messages" (off) jumps to messages from people you blocked or ignored without unblocking them first.
- **Policy updates screen:** the screen about Discord's updated terms and policies closes with one tap on Got it, instead of coming back until you tap the button many times.
- **Copy token:** a Copy Token button in My Account, under Delete Account. It warns you before copying: anyone with your token has full access to your account, so never share it.
- **Lock threads:** adds Lock Thread and Unlock Thread (Lock Post in forums) to the menu that opens when you hold a thread, if you can manage threads. In a locked thread, only people who can manage threads can send messages or open it again once it's archived.
- **Keep the screen on during videos:** the screen no longer turns off while a video is playing, in the chat or in fullscreen. It turns off as usual once the video is paused or over, and GIFs don't keep it on. Replaces Caffeinate.
- **Reply to welcome messages:** the menu of the messages shown when someone joins a server has Reply, and Swipe to reply works on them too.
- **Names in system messages:** tap a name in the messages about people joining a server, being added to or leaving a group, boosts, pins, threads and channel changes to open their profile.
- **Highlighting:** highlights all of a message at once, with its images and embeds, instead of only a part of it: when you press it, when you jump to it (like by tapping a reply), while you're replying to it, and when it mentions you (server invites, stickers and gifts had no highlight). Each has its own option.
- **Username changes:** changing your username or email works again instead of failing with a message asking you to update the app. It shows the captcha Discord asks for, like newer Discord.
- **Turning on 2FA:** turning on two-factor authentication works again instead of failing with "You are unauthorized to perform this request". Other errors show what Discord actually said.
- **Hold images for the message menu:** holding an image, video, file or an embed's picture in chat opens the message's menu, like holding the rest of the message.
- **Sending spoilers:** fixes images you mark as a spoiler being sent without it when Auto-compress Images is on in Discord's Text & Images settings.
- **Message notifications:** notifications from Android for messages with only an embed, a bot's layout, a poll, a sticker, a file, a voice message or a forward show what's in them instead of no text, and a long name in a reply no longer pushes the message out of view. AutoMod alerts say what was blocked and by which rule. When a poll ends, its notification shows the winner, with the server nickname and avatar of who made it. After Android closes Discord in the background, they can still be empty until you open it.
- **Notification light, vibration and sounds:** the switches that turn these off in Discord's Notifications settings work on Android 8 and newer, where they did nothing before. They count for calls too. After Android closes Discord in the background, they work again once you open it.
- **Group icons in forwards:** the line under a message forwarded from a group DM shows the group's icon instead of an empty space.
- **Corners on ping badges:** no more dark corners around the number of pings on the highlighted channel in the channel list.
- **Flash when opening channels:** opening a channel or DM no longer sometimes shows the DM list, or the channel that was open before, for a moment first.
- **DM list scroll:** the DM list stays at the top when a new message moves a DM up, and opens at the top when you come from a server, instead of ending up scrolled down.
- **Editing replies:** editing a reply that doesn't ping no longer turns its ping on when the message it replies to was deleted or isn't loaded.
- **Search after leaving the app:** opening the app again from its icon no longer closes your search, or the image or video you opened from it.
- **Hide chat box in read-only channels:** in channels you can't send messages in, only the "You do not have permission" message shows, without the chat box's buttons and text field showing through it with transparent themes.
- **Image order in the gallery:** old images from some apps (like Ancestry) no longer stay above your newest ones when you pick an image to send.
- **Missing messages:** messages sent while the app was in the background are no longer missing when you open their channel, like from a notification. Opening a reaction's notification shows the reactions on the message too.
- **Flickering mentions in embeds:** roles, people and channels mentioned in an embed no longer turn into "deleted-role", "invalid-user" or "deleted-channel" for a moment, like when you react to a message to get a role.
- **Blurry server icons:** server icons no longer turn blurry when you move servers around in the server list.
- **Profile picture quality:** profile pictures, banners and server icons no longer get blurry or jagged when you crop them.
- **Original file names:** files show and download with the name they were sent with, including spaces and characters like Japanese ones, instead of a name with those left out or replaced with _. Files you send keep their name too, instead of having ? for such characters.
- **Downloads without an extension:** images and videos downloaded from embeds always get their extension, like .png or .jpg, so other apps can open them.
- **Spoilers in search and pins:** tapping a spoiler in search, pins or your mentions reveals it instead of jumping to the message.
- **Search button on small screens:** the search button is above a server's channels on narrow phones too, instead of in the side menu in place of Threads.
- **Saving your profile:** saving your avatar, banner or bio works when Discord asks for a captcha, by showing it, instead of failing.
- **Play embeds:** YouTube, Twitch, TikTok, SoundCloud and Spotify embeds play in the chat instead of opening the browser, and so do videos from sites like fxtwitter. Spotify only has 30-second previews. Replaces PlayEmbeds, PlayableEmbeds and Fluff.
  - "Replace the whole embed card" (off) plays videos in place of the whole embed, and "Rotate fullscreen to landscape" (off) turns the screen for landscape videos. "Don't pause other apps" (off) lets their music and videos go on. "Play several at once" (off) plays up to 4 embeds at the same time, which uses more memory, battery and data.


</details>

<details markdown="1">
<summary>Backports</summary>

- **Slash commands:** brings back bot slash commands: type / to see and use the commands of the server's bots, of a bot in its DM, and of apps added to your account or to a group DM, like newer Discord. Aliucord's own commands keep their section. An image you paste goes into the command's image option. With Discord's Developer Mode on, hold a command in the list to copy its ID. Replaces SlashCommandsFixBeta.
- **Newer built-in commands:** adds newer Discord's own commands: /ban, /gif, /kick, /leave (in groups), /msg, /nick, /schedule, /sticker, /thread, /timeout and /tts. You only see the ones you're allowed to use in the open channel.
  - **/schedule:** sends a message by itself at a time you pick, from 10 minutes to 8 days ahead. You can have one waiting at a time, or 25 with full Nitro (not Basic). The option's settings list them, to send one now, change its time or cancel it.
- **Bot message layouts:** shows the newer layouts bots use (Components v2), with their text, media, files, colored boxes and buttons, also in link previews, forwarded messages, Recent Mentions, bookmarks and pins. Replaces ComponentsV2Beta.
  - Videos in galleries play in the chat with the play button. Tap anywhere else to open them fullscreen.
  - Shared Checkpoint cards (Discord's yearly recap) show too.
  - Collapsibles open and close when you tap them, and the ... button next to a bot's buttons opens a menu with more actions.
  - They show in search results too.
- **Forms:** shows the forms bots open in the current format: fields with labels and descriptions, choices, radio buttons, checkboxes, file uploads, colors (with Discord's color picker) and text.
- **Markdown:** adds newer Discord's headers, subtext, hyperlinks, lists, colored `ansi`, `diff`, `json` and `go` code blocks, hex colors, and command and game mentions (in custom statuses too). Replaces MarkdownFix, CopyCodeBlocks and BetterCodeBlocks.
  - Each heading can have its own color and size.
  - Code blocks have a copy button.
  - Fixes code blocks and broken posts in forums.
  - Links to a server's own pages (Channels & Roles, Browse Channels, Server Guide and Linked Roles) show with their icon and open the page. Channels & Roles and Browse Channels need "Onboarding and Browse Channels" on.
- **Discord links:** shows links to Discord channels, messages and files as mentions with their names, like newer Discord. Replaces NewLinks.
- **@game mentions:** type @game and a game's name in the chat box to mention a game. Replaces GameMentions.
- **@time timestamps:** type @time (optionally followed by a time, like @time 5pm) to insert a timestamp that shows in everyone's own time zone. Replaces Time.
- **Image descriptions:** shows image descriptions (alt text) on images, and on the images of embeds and link previews, and lets you add one to images you send. Replaces ImageDescriptions.
- **Forum tags:** lets you pick tags when creating a forum post, and change a post's tags from its long-press menu, with newer Discord's tag picker (tags as chips) and New Post screen. Replaces ForumTagFix.
- **Notification settings:** the Notifications settings page has newer Discord's options: reactions, friends, events, badges and waking the screen. Replaces Notifications.
- **Report menus:** reports messages with Discord's current report categories and questions instead of the old report form. Replaces ReportForm.
- **Report Raid:** adds Report Raid to the server menu of Community servers you moderate, to tell Discord your server is being raided. Replaces ReportRaid.
- **Profile connections:** shows connection details (member since, Steam games and items, Reddit karma, followers), a check on verified ones, and icons for newer connection types on profiles. Riot Games and Battle.net accounts linked in newer Discord show too. Replaces ConnectionInfo.
- **300-character bios:** lets your About Me and server profile bios be up to 300 characters instead of 190. Replaces Bio300.
- **Leaderboard messages:** shows the server gaming leaderboard's messages (a new week, a new 1st place, the weekly winner) instead of "Original message was deleted".
- **Yourself in voice channels:** shows you in a voice channel's member list and its voice sheet when you're in it on another device, with your mute, deafen, camera and LIVE icons and your stream's preview. You're greyed out, unless you turn off "Grey yourself out".
- **Games and activities in voice channels:** shows the game people in voice channels are playing, and the channel's running activity and who's in it, in the channel list and the voice sheet.
- **Voice channel menu:** long-pressing a voice or stage channel opens the channel menu like a text channel, for everyone, with Mute Channel in it. Replaces VoiceChannelMenu.
- **Paste images:** lets you paste images from the clipboard into the chat box as attachments.
- **Fullscreen videos:** opening a video in fullscreen carries on from where it was playing in the chat, or where you left it the last time you opened it, instead of starting over.
- **Text file previews:** shows the first lines of text files sent in chat (like .txt, .log, code and config files) under their card. Tap the preview to see more, and scroll it. Replaces TextFilePreviews.
- **Audio player:** plays audio files and voice messages right in the chat, with a waveform you can drag on voice messages and a button to play them at 1.5, 2 or 0.75 times the speed. Replaces AudioPlayer.
  - Files continue where you left them, until the app restarts.
  - **Floating player:** a small player for when the message isn't on screen. Tap it to go to the message, or drag it off the side to close it.
  - **Hold the time** to see the file's whole name, download it or copy its link.
  - **Long names:** options make them a bit smaller to fit ("Smaller text for long names"), or scroll them in the floating player.
  - **Other options:** "Keep playing in the background", controls in a notification while audio plays (off, with a seek bar on Android 10 and later), "Show position and length", "Circle on the seek bar", "Hide the download button" and "Old layout".
- **Newer emojis:** adds the emojis from Emoji 13.1 to 17.0 (like 🫠 🫶 🥹 🩷) to the emoji picker and messages, with skin tones. Options choose the newer or older look of 🥺 and 🥹. Replaces NewEmojis.
- **Forward messages:** adds Forward to the message menu, to send a message to one or more DMs, channels and threads, with an optional message. Star the ones you use most to keep them at the top. Replaces ForwardMessages.
  - "Go to the channel after forwarding" (off) opens where the message went.
- **Message bookmarks:** Bookmark Message in the message long-press menu, and a bookmark button in Recent Mentions' top bar that shows your bookmarks as messages (tap one to jump to it). Bookmarks are saved to your account, like on newer Discord. Replaces MessageBookmarks.
- **Message reminders:** get reminded about a message later, from its long-press menu, with a notification when it's due. A clock button in Recent Mentions lists your reminders. Reminders are saved to your account, like on newer Discord. Replaces MessageReminders.
- **Close DMs:** Close DM in the sheet that opens when you hold a DM in the DM list, and Leave Group for group DMs. Replaces CloseDMs.
- **Pinned DMs:** pin DMs to the top of the DM list from the sheet that opens when you hold one, with a pin at the right of their row. Pins are saved to your account, like on newer Discord. Replaces DMPins.
- **Favorite channels:** hold a channel, a DM or a group DM to favorite it. Favorites show at the top of their server, and together in a Favorites server under the Direct Messages button, in the order and categories you gave them in newer Discord. The Favorites server also lists the threads you're in under their channels, and who's in your favorite voice channels and stages. Replaces FavoriteChannels.
  - **Favorites at the top of their server** (on): turn it off to leave favorite channels in their own categories in their server, like on desktop, so only the Favorites server has them together.
  - **Pinned channels:** an option to also pin channels in their own server, under Favorites.
  - **Hiding Favorites:** turn Show Favorites off or on in the server's sheet. "Close button on categories" (off) also puts an X on the category. Hold the Favorites server to hide it or reset your favorites.
  - **Sync:** both are saved to your account. Without Nitro, Discord keeps only 3 favorites: "Only on this device" keeps them on your phone instead, with no limit.
- **Friend nicknames:** give friends a nickname only you see, from the ⋮ menu on their profile. It's shown in DMs, their member list, the DM list and the friends list, and saved to your account like on newer Discord. Replaces FriendNicknames and NativeFriendNicknames.
- **New Add Friend page:** add a note to a friend request, and share or copy a link that adds you as a friend, like on newer Discord. The friends list shows the notes of pending requests, the ones you got and the ones you sent. The page no longer asks for a tag, and Nearby Scan is gone, since the Google service it used was shut down. Replaces FriendCodes.
- **Account switcher:** switches between accounts from the settings' top bar or the status picker (hold your avatar), without logging you out of the others. Replaces AccountSwitcher.
  - Accounts you log in to are added by themselves.
  - You can export your accounts to a file and import them on another device. Keep that file private: it holds your login tokens.
- **Display name and pronouns:** change your display name and pronouns from Edit Profile, and your pronouns in each server from its server profile, like on newer Discord. When Discord asks for a captcha, it opens Discord's own captcha and saves once it's solved. Replaces ProfileIdentity.
- **Profile decorations and server tag:** the User Profile settings show your avatar decoration, nameplate, profile effect, profile frame, display name style and server tag, like on newer Discord. Tap one to pick another, or None to take it off. Decorations, nameplates, effects and frames have to be yours already, and display name styles need Nitro.
  - **Badges:** hide the ones you don't want on your profile, or sort them (sorting needs Nitro).
- **Status bubble in settings:** your custom status is in a bubble next to your avatar in the settings, like in newer Discord. Tap it to set or change your status.
- **Devices:** adds a Devices page to User Settings, to see where your account is logged in and log out of one device or all the others. Replaces Devices.
- **Voice messages:** adds a microphone button by the chat box, to record a voice message or turn an audio file into one. Replaces VoiceMessages.
  - The button can sit inside the chat box, or be hidden and replaced by /voice.
  - **Hold to record:** hold the button to record, let go to send, or slide left to cancel.
  - **Quality:** 32, 64 (default) or 96 kbps.
  - **Preview:** tap Preview while recording to listen before you send or delete it. With Hold to record, "Listen before sending" (off) opens the recording when you let go.
- **Emoji skin tones:** pick a skin tone from the hand next to the emoji picker's search bar, like newer Discord. Emojis with skin tones are shown, sent and suggested while typing in it, recently used emojis included, and it's saved to your account.
- **Media groups:** shows a message's images and videos together in a grid. When you open one, swipe between them, or swipe up or down to close it. Replaces GroupMedia, MosaicFork and SwipeMediaViewer.
  - "Show them in a grid" (on): turn it off to keep them under each other without cropping, and still swipe between them.
- **Media, files and links:** adds a Media button above the member list, which shows the images and videos, files and links sent in the channel or DM. Swipe between images, or hold one to jump to its message. Replaces ChannelTabs.
  - The button at the top of the page switches between a grid and a list.
  - "Tabs on the left" (off) puts the tabs at the left side with larger text, like newer Discord, instead of in the middle.
  - "No swiping between tabs" (off) only changes tabs when you tap them, and "Hide the button in" hides the Media button in servers and DMs you pick, or in single channels with the arrow next to a server.
- **Newer call sounds:** plays newer Discord's sounds when you turn your camera on or off, when you leave a call, and when an activity starts or ends or people join and leave it. Activity sounds follow the media volume. Each can be turned off, and themes can replace them (see [Sounds](#theme-sounds)).
- **Call time:** shows how long the call in a server voice channel has been going, in green at the right of its row in the channel list, counting up every second, in Discord's monospace font. Replaces TotalCallTime.
- **Message apps:** adds Apps to the message menu and the ⋮ menu of profiles, to find and use the app commands available there. Replaces MessageApps.
- **Server discovery:** adds a Discover button (a compass) under Add a Server, to browse, search, preview and join public servers, or find apps and add them to your account or server. Replaces ServerDiscovery.
- **Super reactions:** shows super reactions in their colors, before the normal ones. Tap one to add or remove yours, or use the button next to the emoji picker's search bar to send a new one. Sending needs Nitro. Replaces SuperReactions.
- **Apps and activities:** adds newer Discord's app launcher, with app commands and activities like Wordle to play with others. Replaces ActivitiesV2.
  - **Where to open it:** the compass in the chat box, the Apps tab in the + menu, Activities in a call, or the button in a voice channel's sheet.
  - **While playing:** the activity's bar shows who's in it, and you can minimize it to a small window to keep using the app.
  - **Buttons:** hold one to hide it, move it or change its icon. With the chat box button hidden, /apps opens the launcher. With Modern chat box on, an option hides the button while you type.
- **Cropping profile pictures:** shows the circle your profile picture will be in while you crop it. To crop the same picture again, tap your profile picture and then "Crop Again" before you leave the page.
- **Recent avatars:** changing your avatar in User Profile shows your six most recent profile pictures, synced with Discord. Tap one to use it again (saved with Save, like a picked picture), or hold it to remove it from the list. Replaces RecentProfilePictures.
- **Delete app replies:** delete an app's reply to a command or app you used, in servers and DMs, like in newer Discord.
- **Profile effects:** shows people's name styles, role gradients, profile colors, frames and animated effects. Each can be turned off. Replaces ProfileEffects.
  - "Full names in chat" (off) shows long names in full above messages.
  - "Name fonts in system messages" (on) shows them in messages like the ones about people joining a server too.
- **Member since:** shows on profiles when the account was made and when they joined the server. Tap it to switch between dates and how long ago. Replaces UserDetails and BetterUserDetails.
  - "Last message" adds when they last wrote there, and "Number of days" adds how many days ago each date was.
- **Profile board and wishlist:** adds Board, Activity and Wishlist tabs to the profiles that have them, with the person's games and app widgets, what they played, watched and listened to lately, and the Shop items they wish for. Replaces ProfileBoard.
  - "Recent activity", "Wishlists" and "Newer tabs" (tabs that look like newer Discord's) can each be turned off.
- **Synced favorites and recents:** syncs your favorite emojis, stickers and GIFs, and your most used emojis and stickers, with your Discord account. Replaces Frecents.
  - **GIFs:** the picker gets a Favorites category with search. Hold a GIF there to favorite it or copy its link, or tap the star when it's open from the chat.
  - **Stickers:** your favorites come first in the sticker picker. Hold a sticker there, or tap one in the chat, to add or remove it.
  - **Favorite any media:** adds the star to every picture and video too.
  - **Recents:** they don't move while the picker is open ("Update recents when the picker closes"), and "Don't add used emojis to Frequently Used" stops counting the emojis you use.
  - Discord's limit is 250 favorite emojis.
- **Forum search and filters:** a bar above a forum's posts, like newer Discord: a search box that finds posts by title (archived ones too), a Sort button (Recent Activity or Creation Time) and a Tags button that shows only posts with any or all of the tags you pick.
- **Friends search and tabs:** a search box and Online, All and Pending tabs pinned under the Friends screen's title. The search looks through friend nicknames, display names and usernames, and the Pending tab shows how many requests are waiting.
- **Collapsible emoji sections:** tap a server's name in the emoji picker (or a category's, like Favorites) to collapse its emojis, and tap again to open them; an arrow after the name shows which way it is, like desktop. They stay collapsed after a restart, and searching still finds their emojis.
- **Most used emojis first in suggestions:** when you type an emoji's name in the chat box, the matching emojis you use most are at the top. With Synced favorites and recents on, it goes by what you use on your account, not only in Aliucord.
- **Leave groups silently:** adds "Leave without notifying other members" to the Leave Group dialog, like newer Discord, so the group gets no message that you left. Its "Checked by default" option starts it checked.
- **All activities on profiles:** shows everything someone is doing (games, Spotify, ...) instead of only the first one, but only one game at a time. Turn off "Show all activities" to keep the others behind a "Show more" row.
- **Activity in status lines:** the line under names in the member list, DMs and friends shows the song, video or game with newer Discord's green icon (and its Activities icon for Discord activities like Wordle), then the custom status (♫ Song • status), like newer Discord, instead of only one of them.
  - Pick new or old icons, or let them match Newer icons, and turn the icon off for playing, streaming, listening, watching or competing to have words like "Playing" instead.
- **Larger group DMs:** with Nitro, add up to 25 people to a group DM instead of 10, like newer Discord, with a Nitro icon next to the group's member count. Discord is still rolling this out, so until your account has it, adding more than 10 is refused.
- **Enhanced role colors:** lets you give a role a gradient or Holographic color in Server Settings > Roles, in servers that can use them.
  - "Local style" shows every colored role in the servers you pick that way, only on your phone. It needs Profile effects on too.
- **New themes:** adds newer Discord's themes to the Appearance page: Light, Ash, Dark and Onyx, and the Nitro gradient themes. Replaces NewThemes.
  - Your theme syncs with your account. Without Nitro, the Nitro themes stay on this device.
  - "Custom gradient" makes your own gradient theme: pick up to 5 colors (drag them to change their order), their direction and intensity, and a light or dark theme, with a preview. With Nitro it syncs with newer Discord's custom theme.
  - "Old dark theme" goes back to Discord 126.21's own dark colors, on this device only.
  - On Android 10 and older, restart the app to see a new theme's colors.
  - Works with the Themes plugin 1.0.11 or later: your custom theme wins, and New themes colors the rest. It can't be used with Themer or an older Themes.
  - With a background picture from the Themes plugin and its transparency set to "Chat" or "Chat & Settings", the picture is behind the chat and the Nitro theme's gradient everywhere else. With "Full" the picture replaces the gradient.
- **Muted and deafened in DM calls:** in DM and group DM calls without video, a badge on each person's avatar shows when they're muted or deafened, like newer Discord.
- **DM header profile:** a DM's header shows the person's avatar (or the group's icon, as in the DM list) instead of the @ icon, and their custom status or activity under their name, like newer Discord. Replaces ProfileInHeader and AvatarInHeader.
  - Each part can be turned off, and an option shows the server's icon in server channels. A preview at the top of its options shows the header as you change them, with a status you pick (playing, streaming, listening and so on).
- **New member badge:** a green flower next to the name, in chat, of people who joined the server in the last 7 days, like newer Discord. Tap it to see what it means. Replaces NewMemberBadge.
- **Unread pins:** a blue dot on the Pins button, above the member list, when a channel has pinned messages you haven't seen yet, like newer Discord. Opening the pins clears it, on your other devices too. Restart the app after turning it on. "Red dot" (off) makes the dot red, like in older Discord versions.
- **Onboarding and Browse Channels:** lets you pick which channels you see in community servers, and answer the questions a server asks when you join. Replaces Onboarding, ChannelBrowser and FixOnboardingFork.
  - Channels you don't follow leave the channel list and no longer make the server unread. Show All Channels, in the server's menu, brings them back.
  - In servers without questions, the Browse Channels row is hidden while you see all channels. Turn off Show All Channels to get it back.
  - Once you've picked channels in a server, holding a channel or category there can follow or unfollow it too.
  - Change your answers later in Channels & Roles. You can't chat until you answer a server's questions.
- **Settings search:** a search box in User Settings that finds every row there (also ones added by plugins), the options on Discord's own pages, Fixes' options, and plugins with settings by name. Options inside other plugins' pages can't be searched.
- **Discoverable label:** shows "Discoverable" under the channel's name at the top of the chat when messages in the channel can be shown on web pages.
- **Clone channel:** hold a channel and tap Clone Channel to copy it with its settings, but not its messages, to any server where you can manage channels. In another server, it only keeps the permissions for @everyone and isn't in a category. Replaces CloneChannels.
- **Search filters:** adds newer Discord's message search filters, like dates, pinned, file type and name, links, polls, forwards and sorting. They're suggested while you type. Replaces Scout.
  - **exclude:** leaves messages out, like exclude: bot, exclude: link or exclude: image.
  - **from:** and **mentions:** work with just a username or a user ID.
  - "Sort the filters" lets you drag them into the order you want, and put the ones you rarely use under a "More filters" row.
- **Search preview:** tapping a message in search shows the messages around it on a page of their own, so you don't lose your search. Its Jump to Message button opens the channel. Works in a channel's pinned messages too. Replaces SearchPreview.
- **Message grouping:** messages someone sends within a few minutes stay under one name and picture, also around images, embeds, stickers and mentions, and however many there are. Replaces Clump.
- **Vibrate on taps:** a slight vibration when you open or close a server folder, tap Search in the bottom bar or tap a server's name above its channels. Pick where in its options.
- **Go to the bottom when sending:** sending a message while you're scrolled up in a chat takes you to the bottom. When you're far up you stay where you are, unless you turn on "However far up".
- **Rules channel icon:** a server's rules channel gets a book icon instead of the #, like newer Discord. Pick the new or the old book, or let it match Newer icons. Replaces UITweaks.
- **DM previews:** shows the last message under each name in the DM list, also in group DMs, like newer Discord. It takes the place of the person's status and the group's member count. Replaces Glance.
- **Jump to bottom button:** the button that takes you to the newest message shows up once you're about a screen up, instead of 15 messages up. You can pick another distance, from any amount to 5 screens.
- **Emoji picker's search bar:** once you've scrolled down in the emoji, GIF and sticker picker, the tabs and search bar stay hidden until you're back at the top, instead of coming back on any scroll up.
- **Reaction popups:** a popup at the top of the screen shows when someone reacts to one of your messages while you use the app. Tap it to open the message. "Show for" can limit it to direct messages. Muted servers and channels don't show any. Replaces ReactionNotifier.
- **Post and thread options:** the menu from holding a forum post gets more of newer Discord's options: react to the post without opening it, and follow, close, pin or delete it. Threads get Join, Close and Delete. You only see the ones you're allowed to use, and an option hides the emojis to react with.
- **Follow announcement channels:** adds Follow to the menu from holding an announcement channel you can post in, to get its posts in a server of yours. In the ones you can't post in, Discord already has a Follow button at the bottom.
- **Newer server settings:** a server's settings are sorted into the groups newer Discord has, and get AutoMod, Stickers and Soundboard pages and newer role pages. You only see what you have permission for. It's in Modern layout too, with the same switch. More backported settings pages are coming soon. Replaces ManageStickers.
  - **AutoMod:** rules that block messages, send an alert to a channel or time members out by themselves, for words you choose, commonly flagged words, spam and mass mentions. Create, change, turn off and delete them, and pick roles and channels they skip.
  - Community servers also get the rules for names in profiles and for raids.
  - **Stickers:** add, change and delete the server's stickers. With the Create Expressions permission you can add emojis, stickers and sounds, and change your own.
  - **Soundboard:** add, change and delete the server's sounds. On Android 10 and newer you can also cut a part out of longer ones.
  - **Roles:** look like in newer Discord, with how many members each has, their icon, and pages for their permissions and members, where you can add up to 30 members at once.
  - **Permissions:** roles and channels have switches for the newer ones, like Use Soundboard and Create Polls.
- **Profile privacy:** adds newer Discord's profile options to Privacy & Safety: who can see your full profile, and whether friends are told when you update it.
- **™, © and ® as text:** they stay small text in messages instead of turning into emojis, like in newer Discord.
- More backports coming soon...


</details>

<details markdown="1">
<summary>Other (off until you turn them on)</summary>

**Fake Nitro** is one row in the Other tab with seven options behind it (search finds the row and each option). The first two get around Nitro's limits, which is against Discord's terms.

- **Fake emojis:** use animated emojis and emojis from other servers without Nitro, and emojis that are locked because their server lost its boosts. They're sent as a link to their picture, and Fixes shows such links as normal emojis, also from people with other mods. Others see the picture. It doesn't work for reactions, and needs a restart after you turn it on. Replaces NitroSpoof and FreeNitroEmojis.
  - **Size:** how big the picture is for people without it, from 32 to 128 pixels.
  - **Show as pictures** (off): you see fake emojis as pictures and GIFs, like people without Fixes do. Fake stickers has it too.
  - **Invisible link text** (off): others see a gap instead of the emoji's name when there's other text in the message.
  - **Send as plain links** (off): emojis between text are sent as their full link, instead of as a name with the link behind it.
- **Fake stickers:** the same for stickers from other servers, Discord's own, and ones that are locked because their server lost boosts, in the size you pick. Most of Discord's own are sent as a GIF made on your phone, so you need to be allowed to send files in the channel. Replaces FakeStickers.
- **UserPFP avatars:** shows the profile pictures people set in the UserPFP database, in profiles, or everywhere with "Also outside of profiles". [How to get your own](#userpfp). Replaces UserPFP.
- **UserBG banners:** shows the profile banners people set in the USRBG database when they have none from Nitro. [How to get your own](#userbg). Replaces UserBG.
- **Decor avatar decorations:** shows the avatar decorations people picked in Decor, also with Vencord, when they have none from Discord. Tap "Choose your decoration" in its options to sign in to Decor and pick your own. Replaces FakeDecor.
- **Fake profile colors:** shows the profile colors people hid in their About Me (3y3), also with Vencord, when they have none from Nitro. Tap "Choose your colors" in its options to hide your own. They use up some of your About Me's length. Needs Profile effects, with its Profile colors on.
- **Real or fake on profiles:** labels on profiles tell if the avatar, banner, decoration and colors are Discord's or from the options above. Tap one to switch between the two.

**The other options:**

- **Instant messages:** messages you send show up right away, without animations, flickering or jumping while they're sent. Its "Grey out messages being sent" option keeps Discord's grey on a message until it's sent. Replaces InstantMessages.
- **Paste stickers:** picking a sticker puts it in the chat box instead of sending it right away, so you can add a message. Works with Fake stickers too: the sticker's link goes with your message. Replaces StickerPaste.
- **Message menu in search:** holding a message in search opens its menu, like in chat, instead of jumping to it. Tapping still jumps to the message.
- **Darker images in search:** fixes images and videos in search results looking darker when searching in DMs.
- **Keep your place in search:** after you jump to a message from search, opening the search of that server or channel again shows the same results, where you left off. Going back from the search starts a new one next time. Replaces SearchScrollSaver.
- **Keep channel list scroll:** remembers how far each server's channel list was scrolled, even after restarting, and opens it there again. Replaces KeepChannelScroll.
- **Open menus fully:** menus that slide up from the bottom, like a message's long-press actions, open all the way instead of half-way, so you don't have to swipe them up. Handy with a mouse or keyboard.
- **Easier to swipe menus away:** menus that slide up from the bottom close with a short or quick swipe down. Pick how far you have to swipe in its options.
- **Zoom into videos:** pinch to zoom into videos in the media viewer, drag to move around, double-tap to zoom in or out, or use the zoom buttons in the video's controls ("Hide the zoom buttons" in its options takes those away).
- **GIF and sticker cache:** keeps GIFs from the picker and stickers on your phone, so they show right away next time. You can set how much space it uses and how long it keeps them, or clear it.
- **Emoji cache:** keeps the custom emojis you see on your phone, so they show right away instead of downloading again. Its options set how much space it uses (50MB to 1GB, or unlimited) and have a Clear cache button.
- **Data saver:** uses less mobile data. Images, videos and GIFs in servers only load when you tap them, and a server's chat only when you pick a channel or close the channel list. The app starts in your DMs. Discord still sends your server list and new messages, which can't be turned off.
  - "Save data" makes it work always instead of only on mobile data.
  - Profile pictures, server icons and banners that aren't on your phone yet are left out, also in DMs. Each part can be turned off.
  - Emojis and stickers, and images in DMs, load as usual unless you turn those on too.
- **Queue messages in slowmode:** text you send while a channel's slowmode counts down waits, and is sent when it ends. Tap the line above the chat box to see, edit or cancel waiting messages. Doesn't work for files or stickers, and the app has to stay running.
- **Clone stickers:** tap a server's sticker in a message to add it to another server where you can create stickers, save its picture or copy its link. Replaces ShittyDownloadStickers.
- **Show permissions:** shows someone's permissions in a server on their profile, and adds View Permissions to the menu from holding a channel or category, to see what you, roles and members can do there. Replaces ShowPerms.
- **Paste GIFs into the chat box:** picking a GIF puts its link in the chat box instead of sending it right away, so you can add a message. The GIF picker stays open, or closes after picking (always, or only after a search) with the "After picking a GIF" option. Replaces AppendGifAsUrl.
- **Silent typing:** others don't see "is typing..." while you type. Replaces BetterSilentTyping and BestSilentTyping.
  - "Keyboard button in the chat box" adds a button to turn it on and off, which can be see-through or hidden while you type.
- **Show your own typing:** "is typing..." above the chat box shows you too, as others see it: not while Silent typing is on, and in servers also when you type on another device. Works with CustomTypingIndicator.
- **No delete confirmation:** Delete Message in a message's menu deletes it right away, without asking if you're sure. Replaces 1ClickDelete.
- **Hide blocked messages:** messages from people you blocked are hidden completely, instead of showing as "blocked messages" you can tap to see. Replaces HideBlockedMessages.
  - "Hide ignored messages too" (off) does the same for people you ignored in newer Discord.
- **No number highlighting:** numbers in messages and channel topics aren't turned into blue phone number links. Links and emails still work. Replaces NoLinkify.
- **Show spoilers:** spoilers are shown right away, without tapping them: text, images, videos and embeds. Replaces AutoShowSpoilers.
- **No embed copying:** holding the text of an embed, like a link preview, no longer copies it. Replaces NoCopyEmbeds.
- **Tap tap:** double-tap a message to reply to it, or to edit it when it's yours. Replaces TapTap.
  - **Edit your own messages** (on): turn it off to reply to them instead.
  - **Delete messages** (off): double-tapping a message you can delete asks to delete it instead. Only your own, unless you turn off "Delete only your own messages".
  - **React to messages** (off): double-tapping a message reacts to it with an emoji you pick instead of replying, and double-tapping it again takes the reaction off.
  - **Other options:** open the keyboard after the double tap, change the double tap speed, and hide the menu buttons you no longer need.
- **Quick actions:** tap a message to open a small bar with actions and emojis to react with. Replaces QuickMessageActions.
  - Pick what's in it and drag it into the order you want: anything from the message menu (also options other plugins add there), and as many emojis as you want.
  - Set how long after your tap it opens, from 0 to 5000 milliseconds. "Open above the message" (off) opens it above instead of below.
- **Swipe to reply and edit:** swipe a message from right to left to reply to it, and swipe your own message further to edit it (an option edits it with a short swipe instead, and "Only my own messages" leaves other people's alone). Works on bot message layouts and buttons too. Replaces SwipeToReplyAndEdit.
- **Skip Hold Up for links:** opens links straight in your browser, without Discord's Hold Up prompt asking if you're sure. Replaces LayoutController and AlwaysTrust.
- **Hide incoming calls:** incoming calls don't ring: no ringing screen, sound or notification. You can still join a call from its DM. Replaces BlockCalls.
- **Copy user info:** adds Copy User Info to the ⋮ menu of profiles, to copy someone's username, display name, bio, custom status, or picture and banner links, or download the pictures. Also works for their server profile and your own. Replaces CopyUserInfo.
- **Reverse image search:** finds where a picture comes from. Hold Open in Browser in the fullscreen viewer, or pick Search Image in a message's menu. Replaces ReverseImageSearch.
  - TinEye and trace.moe (for anime scenes) show results in the app. Google Lens, Bing, Yandex, SauceNAO and IQDB open in your browser.
  - "Search with" always uses the one you pick. Tap a result to open it, or hold it to copy the link.
- **Mark all as read:** hold the Direct Messages button at the top of the server list to mark all your DMs, or all your servers (with their threads and forum posts), as read. Replaces ReadAll and ReadAllButton.
- **Install plugins from anywhere:** install plugin zips and links from any server, channel or DM, not only the Aliucord server's plugin channels: from the message and link menus, and with Plugin install buttons, which ask first for plugins nobody there has checked. Replaces PluginDownloaderEverywhere.
- **Device status:** status dots show the device someone is on (a phone, a computer, a browser, a console or a VR headset) in their status's color. Replaces BetterStatusIndicators.
  - Options add a ring in the status's color around avatars, separately for the member list, DMs, friends list, chat, profiles, User Settings and the bottom bar. "Ring thickness" makes them thinner or thicker, and "Outside the picture" (off) puts them around avatars instead of over their edge.
  - Options add icons for each of their devices next to names in the member list, DMs, friends list and profiles, with or without the status dot's. The one for DMs also shows them at the top of the chat.
  - "Your theme's colors" (off) gives the icons and rings your theme's green, yellow and red. Works with Themes and Themer.
- **View profile pictures:** tap the avatar (decorations included) or banner in someone's profile, or a server's icon or banner in its profile, to see it in full screen. Replaces ViewProfileImages.
- **Favorite any emoji:** tap an emoji in a message to add it to your favorites, also when you're not in its server, and pick it in the chat box. It's sent as a link to the emoji's picture, which looks like a normal emoji to you with Fake emojis on. Doesn't work for reactions.
- **Hide server banners:** profiles show the person's own banner instead of the banner they set for that server.
- **Always animate:** animated profile pictures play in chats, the member list, DMs and other lists, and animated server icons in the server list. Pick either or both. Uses more data and battery. Replaces AlwaysAnimate.
- **Open the keyboard when replying:** replying to a message opens the keyboard, so you can start typing right away. Works with Swipe to reply too.
- **Expandable chat box:** once your message has five lines, a button under the + makes the chat box taller, and another one there makes it full screen. Sending or going back makes it small again. Its options change how tall it gets, and can show the button with fewer lines too.
- **Look up members:** adds the /profile command, which opens the profile of anyone in the server. Type a name and pick them from the list, without having to find a message or mention from them.
- **Edit messages locally:** adds Edit Locally to a message's menu, to change the text of any message. Only you see it, nothing is sent, and the original is back when you restart the app. Replaces EditMessagesLocally.
- **Unread messages:** changes where chats open and when new messages count as read. Each part has its own switch in its options:
  - **Open at the first unread message** (on): opening a channel with many unread messages starts at the first of them, right under the bar that counts them, instead of somewhere in the middle of them. Opening a channel from a notification, or right after returning to the app, does too, and messages you missed aren't marked as read before you see them.
  - **Remember chat position** (on): coming back to a channel returns to where you were in it, also after jumping to an older message from search, a reply or a link, instead of a few messages below it or the newest message.
  - **Keep the number of new messages** (on): going to an older message, like by tapping a reply, doesn't change the number on the bar above the chat.
  - **Exact number of new messages** (off): that bar counts up to 1000, instead of stopping at "50+".
  - **Unread while the chat is covered** (off): new messages in the open channel stay unread while you're in the channel list, the member list or another tab, until you go back to the chat.
  - **Clear the New messages line when sending** (off): sending a message takes away the red "New messages" line and that bar.
- **Bluetooth call quality:** calls on Bluetooth headphones sound as good as music, instead of like a phone call. Your phone's own microphone is used then, not the one in the headphones. Wired earphones and the speaker keep working as they always did. Replaces FixBluetoothAudioQuality.
- **Stay connected in the background:** Discord stays connected for 30 minutes, 2 hours or always after you leave it, so chats and unread messages are up to date when you come back. A silent notification shows while it does, with a button to disconnect. "Hide the notification" in its options opens Android's settings for it, where you can turn it off (Android 8 and newer). Experimental: it uses more battery and data, you look online while it's connected (unless you turn on "Look offline while away", which shows you as offline until you open Discord again or are on it on a computer), and some phones' battery savers can still disconnect it.

</details>

<details markdown="1">
<summary>Layout (off until you turn them on, except Fixes in settings, Reactions sheet and, on tablets, Tablet layout)</summary>

The Hide options are grouped behind one "Hide elements" row in the Layout tab, and the Modern ones behind "Modern layout" (search finds the rows and each option).

**Modern layout** gives parts of the app the look of newer Discord. It's experimental: some things may look wrong or change in later updates. With a custom theme from Themes or Themer, cards, buttons and the chat box use the theme's own background colors.

- **Modern channel list:** makes a server's channel list look like newer Discord's, with the member count, Search, invite and Events buttons, and a header that stays on top while you scroll.
  - Hold the invite button to copy an invite.
  - Each part can be turned off, and you can also show how many members are online (before or after the member count), or keep the server's name on its banner.
  - "Compact" (off) makes the boost bar thinner and the gaps at the top of the list smaller.
- **Modern chat box:** the chat box is one rounded card with its buttons inside, and the + stays while you type. Messages go behind it as you scroll, except with see-through themes. "Bigger icons" (off) makes its icons as big as in the normal chat box, and closer together.
- **Modern typing line:** "Slowmode is enabled" and who's typing show on the chat's own color, which messages fade out into, instead of a darker band above the chat box. Works with or without Modern chat box, but not with see-through themes.
- **Modern message menu:** the options in the menu from holding a message are on rounded cards, with the ones that delete or report in red at the bottom, and bigger emojis to react with. Sort the options in Message menu while this is on, and choose which ones share a card: drag the dividers between them, tap one to remove it, or tap an option to add one above it.
- **Modern channel menu:** the menu from holding a channel, a category, a DM, a thread or a forum post has its options grouped on rounded cards, with newer Discord's icons and names. Works with Channel menu and Thread menu the same way.
- **Floating profile bar:** a floating card with your picture, name and status takes the place of the tabs at the bottom, with Friends, Search and a bell for your mentions next to it. Each icon can be hidden. Swipe the bar to switch between your direct messages and the server you were last in. It can also have a smaller picture that fits inside the bar, and fully round ends.
  - Tap your name for your settings and again to go back, or hold it to change your status. Your settings slide up and down, unless you turn off "Slide your settings".
  - It shows your avatar decoration, server tag and nameplate (which can be turned off), an icon for what you're doing in front of your custom status, and a red number on the bell for unread mentions in servers.
- **Newer activity cards:** activities on profiles look like in newer Discord: a green timer that keeps counting after a day, how many are in a game's party, a progress bar for music and videos, and the small picture on the corner of the big one. Games come before music.
- **Modern profiles:** profiles look more like in newer Discord. Each part can be turned off:
  - **Under the name:** the badges in a row, and your mutual friends and servers, which you can tap to see who and which. An option shows the servers below the friends, each with their pictures.
  - **Status bubble:** the custom status is in a bubble next to the avatar. Tap your own to set or change it.
  - **Buttons:** they're rounded, and one Call button asks if you want a voice or a video call. The edit buttons on your own profile follow its colors, or your custom theme's accent color.
  - **Notes:** the note is one row that opens its own screen, where you save it with Save.
- **Modern emoji panel:** the chat box's panel with emojis, GIFs and stickers looks like newer Discord's, with a lower row of servers. Drag it up from anywhere to make it taller, up to the top of the chat, and down to make it smaller or close it.
  - The newer look and each part of it, the lower tabs and search box, the lower row of servers and dragging can be turned off on their own. With "Drag from anywhere" off, only the bar at the top drags the panel.
  - Its options also change its height (by default newer Discord's), and how many emojis are in a row, from 5 to 12.
- **Newer font:** shows text in gg sans, newer Discord's font, with bolder names and brighter, bigger messages in chat. "Message text" in its options can keep the old size, or use Discord 205's smaller "classic chat text size", and "Smaller channel name" (off) makes the name above the chat smaller. Fonts from Themes, FallbackFont and ForceSystemFont are used instead of it when you have those.

Newer server settings (Backports) is listed there too.

**Cards** is one row too, and puts parts of the app on rounded cards. Some of the options in Modern layout are listed there as well.

- **Card colors:** choose the color of cards, Modern channel list's search button, Modern chat box and the status bubble, each on its own: slightly lighter than what's behind it (darker in light themes), from your custom theme, or any color. While this is off, they use your custom theme's own background colors.
- **Fixes settings on cards:** each option in Fixes' settings is on a card of its own. Replaces Cards.
- **Discord settings on cards:** each section of User Settings is on a card, also Aliucord's and plugins'. With Newer server settings on, a server's settings are on cards too. Replaces Cards.

**The other options:**

- **Tablet layout:** in wide windows, like on a tablet held sideways, the channel list stays open next to the chat, with your profile, friends, search, mentions and settings below it. On by default on tablets only: on a foldable, turn it on here if you want it.
  - Settings and the other pages open where the chat is, and the members button shows or hides the member list on the other side.
  - Tap your picture or name for your settings, or hold it to change your status.
- **Hide gift button:** hides the Nitro gift button next to the chat box. Replaces LayoutController.
- **Hide invite button:** hides the Invite members button at the top of a server's channel list. Replaces LayoutController.
- **Hide Find your friends:** hides the Find your friends card at the top of the friends list.
- **Hide DM search bar:** hides the search bar at the top of the DM list. Replaces LayoutController.
- **Hide server banners in the channel list:** hides the server's banner at the top of its channel list. Replaces HideServerBanner.
- **Hide call buttons:** hides the voice and video call buttons, with a switch for each place: the DM top bar, the DM member list, profiles and the friends list. Replaces HideCallButtons and LayoutController.
- **Hide call logs:** hides the messages about ended and missed calls in DMs and group DMs. A call that's still going keeps its message, so you can join it.
- **Hide moderation buttons:** hides Manage User, Timeout, Kick and Ban from profiles, and Remove From Group in group DMs, each with its own switch (all on). When nothing is left, the empty card goes too. Replaces HideModActions.
- **Hide edit profile buttons:** hides the buttons to edit your main and per-server profile on your own profile. You can still edit them in User Settings.
- **Hide reactions:** hides the reactions under messages. You can still see them by holding a message and tapping Reactions. "Hide the emojis in the message menu" (off) in its options also hides the row of emojis at the top of that menu. Replaces NoReactions.
- **Bigger media picker:** makes the media picker (the + button by the chat box) cover half, two thirds or almost all of the screen, so you see more photos and files at once.
- **Fixes in settings:** adds Fixes to the Aliucord section of User Settings, under Plugins, to open its settings in one tap. On by default.
- **Changelog colors:** Fixes' changelog shows its groups, and the plugins a new option replaces, in color.
- **Bigger version numbers:** makes the version numbers in changelogs bigger, so it's easier to see where each version starts.
- **Hide invite in member list:** hides the Invite members button at the top of a server's member list. Replaces LayoutController.
- **Reactions sheet:** shows who reacted to a message in a sheet instead of a full screen, with a tab for each reaction. On by default. Replaces OpenProfileInReactions.
  - Tap someone to open their profile, or hold an emoji to see its details.
  - "Taller sheet" (off) makes it always cover at least half of the screen, like in newer Discord.
- **Channel list spacing:** less space between categories and between channels in the channel list, each set on its own.
- **Fully collapse categories:** collapsed muted categories also hide their voice channels with people in them (the one you're in stays), like they hide unread channels, with an optional small voice icon on the category while someone's there. Turn off "Only muted categories" to do it in every collapsed category.
- **Square server icons:** server icons in the server list are rounded squares like in newer Discord instead of circles, along with Direct Messages and folders. Pick how rounded their corners are, from square to very rounded, and whether unread DMs get them too. Two options, both on, give folders and the small servers inside them newer Discord's corners. "Add a Server and Discover too" (on) does the same for the round buttons under your servers. Replaces SquareServers.
- **Square avatars:** profile pictures are squares instead of circles. Pick how rounded their corners are, and turn it off for some places: chat, the member list, DMs, the friends list, profiles, User Settings, the bottom bar, calls, or everywhere else. Device status' rings follow the same shape. Replaces SquareAvatars.
- **Spaced channel names:** server channel names show with spaces instead of hyphens in the channel list and the chat's header, so plugin-support reads as plugin support. Only the look changes. Replaces CleanChannels.
- **Hide Create Group DM:** hides the Create Group DM button at the top of a DM's member list. Its "Also in group DMs" option hides the Add Friends to DM button in group DMs too. Replaces LayoutController.
- **Hide notes:** hides the Note box on profiles. Replaces LayoutController.
- **Hide owner crown:** hides the crown next to the owner in the member list of servers and group DMs. Replaces LayoutController.
- **Hide wave button on join messages:** hides the "Wave to say hi!" button under join messages. Replaces LayoutController.
- **Hide top bar items:** pick what to hide in the bar above a chat: the members, search, threads, call and menu buttons, the unread count, or the channel's icon, name, status and the text under it, or the whole bar, so the chat starts at the top of the screen. Replaces NoBurnIn.
  - "Search in the side menu" puts Search in place of Threads in the menu you open by swiping left. Hold it to open the threads.
  - With the menu button hidden, tapping the unread count opens the channel list.
- **Hide member list buttons:** pick what to hide above the member list, which you open by swiping left: Search, Threads, Pins, Notifications, Settings, and Call and Video in DMs.
- **Hide chat next to open lists:** makes the channel list and member list as wide as the screen when open, without the strip of chat at the side. Swipe to get back to the chat. Wide screens keep the chat.
- **Hide chat scrollbar:** hides the scrollbar at the side of a chat.
- **Hide mention badges of muted servers and channels:** servers, categories, channels and threads you muted no longer show the red number for unread mentions. The mentions are still in Recent Mentions, and direct messages keep their numbers.
- **No threads icon on channels:** channels with active threads keep their normal icon in the channel list, like in newer Discord. Works with the old icons too, and turns on by itself with Newer icons.
- **Always show the threads button:** keeps the threads button above a chat when the channel has no active threads, without a number. Tap it to see the archived ones or start a new one.
- **Full timestamps:** a message's whole time is shown, however long it is, instead of being cut off. When it doesn't fit next to the name, it goes on its own line under it. Replaces UncappedTimestamps.
- **No gap above attachments:** a message with only attachments, embeds, stickers, a poll or a bot message layout (or only a GIF or image link, or a forwarded one) no longer leaves an empty gap under the author's name; the attachment starts right under it, like newer Discord.
- **Blurred spoilers:** hidden spoiler images show a blurred preview under their SPOILER label, like desktop. It's a tiny copy of the image, so it costs almost nothing.
- **Collapsible settings:** tap a section's header in User Settings (Discord's, Aliucord's or a plugin's) to fold its rows away, and tap again to open them; an arrow at the header's end shows which way it is. Folded sections stay folded.
- **Newer forwarded messages:** shows forwarded messages like newer Discord, with a "Forwarded" line and a bar beside what was forwarded, instead of the FORWARDED tag next to the name.
- **Newer icons:** replaces nearly 600 of Discord's icons with the ones from newer Discord, in the same colors and sizes. Needs a restart, and Android 6 or newer. Replaces NewIcons and UITweaks.
- **Line beside the open server's folder:** when the server you're in is in a closed folder, the folder has the line beside it that servers have.
- **Compact messages:** shows chats in an IRC style, like compact mode on desktop: the time, the name and the message on one line, so more messages fit on the screen. Messages with only emojis show them at their normal size. When someone sends several messages in a row, only the first shows the time. "Show profile pictures" (off) adds a small picture before each name and above replies, and "Show role icons" (off) shows role icons. Replaces IRC.
  - More options, all off: put the pictures next to the time, hide server tags, start the text below the name, and show the name only once when someone sends several messages in a row.
- **Message menu:** hide the options you don't use in the menu from holding a message, drag the others into the order you want, and put the ones you rarely need behind "Show more". Options added by Fixes and other plugins work too. Replaces HideMessageChatActions.
  - It also has newer Discord's Message and Mention, hidden until you add them.
  - "Options shown at first" picks how many options show before you swipe the menu up.
- **Channel menu:** the same for the menu from holding a channel, a category or a DM: hide its options, drag them into the order you want, put some behind "Show more", and pick how many show at first. Works with or without Modern channel menu.
- **Thread menu:** the same for the menu from holding a thread or a forum post.
- **Download button on media:** a download button on images, videos and GIFs in chat, so you don't have to open them first. Its options pick what shows it: images, videos, GIFs, and images or videos in embeds. Replaces QuickDownload.
- **Scheduled theme:** shows another theme between two times of the day, like a black one from 00:00 to 7:00, and your usual theme for the rest of it. Only on this device. With New themes on you can pick any of its themes, also the Nitro ones.
- **Readable names:** names in a role color that's hard to see on your theme get a lighter or darker shade of it, in chat, above replies and in the member list. Pick how strong it is, up to Very high. Replaces LetMeRead.

</details>

### CustomRPC
Allows you to set a custom rich presence through plugin settings. Thanks to &lt;@477497542205243392&gt; for helping!

### Shop
Backports browsing Discord Shop collections and collectibles from User Settings.

### QuickReactions
Allows editing which emojis appear in reaction row from plugin settings.

### TranslateMessages
New and better replacement for Translate plugin (not a fork). Has option to auto-translate messages and choose your own API (uses Google API by default).

### DMActivities
Backports seeing activities from your friends in DM row, like in new Discord.

### FallbackFont
Lets you pick your own font file (TTF/OTF) to use for characters your device can't display, instead of showing empty boxes. Works in chat, the chatbox and everywhere else in the app.

### MessageLatency
Port of Vencord plugin.
EXPLANATION: <https://vencord.dev/plugins/MessageLatency>

### DMButtonIcon
Allows you to change the DM icon to any Discord icon through plugin settings.

### Themes
Better version of Themer. Works together with Fixes' New themes option.

### LocalMute
Adds a button in channel context menu to block yourself from typing in that channel. This is useful to prevent accidentally typing in honeypot channels.

### CustomTypingIndicator
Allows seeing and setting a custom typing indicator. This feature is beta and nitro-only.

### LargeUploads
Uploads files to https://pomf.lain.la if it exceeds Discord limit.

# Suggestions

### Try the Fixes beta
The beta is the newest build of [Fixes](#fixes), with changes that aren't released yet. It's here for anyone who wants to test them without waiting for the next version.

<div class="beta-points">
  <div class="beta-pros">
    <strong>Pros</strong>
    <ul>
      <li>You get new features and fixes before everyone else.</li>
      <li>Bugs you report can be fixed before the release.</li>
    </ul>
  </div>
  <div class="beta-cons">
    <strong>Cons</strong>
    <ul>
      <li>I test changes myself when I can, but you can still run into bugs, like ones that only happen on some devices.</li>
      <li>New features can be unfinished, and can change or be removed before the release.</li>
      <li>New betas don't install by themselves, you download them here again.</li>
    </ul>
  </div>
</div>

<div class="beta-download">
  <a class="suggestion-button suggestion-button-primary" href="https://github.com/yutaplug/yutaplugins/releases/download/fixes-beta/Fixes.zip">Download Fixes beta</a>
  <span class="beta-updated" id="fixes-beta-updated"></span>
</div>

<details id="fixes-beta-changes" hidden>
<summary>What's new in the beta</summary>
<div></div>
</details>

<details>
<summary>How to install it, and how to go back</summary>
<ol>
  <li>Move the downloaded <code>Fixes.zip</code> to the <code>Aliucord/plugins</code> folder with a file manager, replacing the one that's there. If your browser named it something like <code>Fixes (1).zip</code>, rename it to <code>Fixes.zip</code> first, so you don't end up with two.</li>
  <li>Restart Aliucord. The beta still shows the last released version's number.</li>
  <li>When the next version is released, update Fixes as usual and you're off the beta.</li>
</ol>
<p>To go back sooner, do the same with the <a href="https://github.com/yutaplug/yutaplugins/raw/builds/Fixes.zip">released Fixes</a>. If something breaks in the beta, send it below with "I'm using the Fixes beta" ticked.</p>
</details>

### Suggest something for Fixes
Have an idea for [Fixes](#fixes), or something it should fix? Send it here. You don't need an account, and nothing about you is shown with your suggestion unless you add a name. Everyone can see the suggestions below and vote on them, and they're marked done once they're in Fixes and whoever sent them replied that it works. Anyone can reply to a suggestion. You can edit, delete or mark done the ones you sent yourself, as long as you're on the same internet connection you sent them from.

<div class="suggestion-announcement" id="suggestion-announcement" role="note" aria-label="Announcement" hidden></div>

<form class="suggestion-form" id="suggestion-form" data-api="https://aliucord-suggestions.pages.dev" novalidate>
  <p class="suggestion-warning" role="note"><strong>No NSFW content.</strong> Suggestions, replies, screenshots or videos with NSFW content are deleted, and whoever sent them is banned from sending suggestions.</p>
  <label class="suggestion-label" for="suggestion-name">Name <span class="suggestion-optional">(optional)</span></label>
  <input class="suggestion-input" id="suggestion-name" name="name" type="text" maxlength="32" autocomplete="nickname" placeholder="Anonymous">
  <label class="suggestion-label" for="suggestion-text">Your suggestion</label>
  <textarea id="suggestion-text" name="text" rows="5" minlength="5" maxlength="2000" required placeholder="Describe the fix or feature. For something broken, say what happens and what you expected instead."></textarea>
  <label class="suggestion-check" for="suggestion-beta"><input id="suggestion-beta" type="checkbox"><span>I'm using the <a href="#try-the-fixes-beta">Fixes beta</a></span></label>
  <div class="suggestion-toolbar">
    <label class="suggestion-button" for="suggestion-images"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>Add screenshots</label>
    <input class="suggestion-file" id="suggestion-images" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple>
    <span class="suggestion-count" id="suggestion-count">0 / 2000</span>
  </div>
  <p class="suggestion-hint">Add as many screenshots and log files (.txt or .log) as you need, and one video of up to 25 MB. Only the developer can open logs.</p>
  <p class="suggestion-hint">You can use formatting like on Discord: <code>**bold**</code>, <code>*italic*</code>, <code>`code`</code>, lists and quotes. Write <code>#</code> and a number, like <code>#123</code>, to link another suggestion.</p>
  <ul class="suggestion-previews" id="suggestion-previews"></ul>
  <div class="suggestion-hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="suggestion-actions">
    <button class="suggestion-button suggestion-button-primary" type="submit">Send suggestion</button>
    <p class="suggestion-status" id="suggestion-form-status" role="status"></p>
  </div>
</form>

### All suggestions
<div class="suggestion-browser" id="suggestion-browser">
  <input class="suggestion-input suggestion-search" id="suggestion-search" type="search" placeholder="Search suggestions" aria-label="Search suggestions" autocomplete="off">
  <div class="suggestion-tabs" role="group" aria-label="Show suggestions">
    <button type="button" data-status="open" aria-pressed="true">Open <span class="suggestion-tab-count" data-count="open"></span></button>
    <button type="button" data-status="tbd" aria-pressed="false" title="Waiting for a reply">TBD <span class="suggestion-tab-count" data-count="tbd"></span></button>
    <button type="button" data-status="done" aria-pressed="false">Done <span class="suggestion-tab-count" data-count="done"></span> <span class="suggestion-tab-count" id="suggestion-recently-done" title="Marked done in the last 24 hours" hidden></span></button>
    <button type="button" data-status="all" aria-pressed="false">All <span class="suggestion-tab-count" data-count="all"></span></button>
  </div>
  <div class="suggestion-sort" role="group" aria-label="Sort suggestions">
    <span>Sort by</span>
    <button type="button" data-sort="new" aria-pressed="true">Newest</button>
    <button type="button" data-sort="top" aria-pressed="false">Top voted</button>
    <button type="button" data-sort="answered" aria-pressed="false">Recently answered</button>
    <button type="button" data-sort="done" aria-pressed="false" hidden>Recently done</button>
  </div>
  <div class="suggestion-admin-bar" id="suggestion-admin-bar" hidden>Managing suggestions <button type="button" class="suggestion-link" id="suggestion-announce" hidden>Add announcement</button> <button type="button" class="suggestion-link" id="suggestion-logout">Log out</button></div>
  <p class="suggestion-status" id="suggestion-list-status" role="status">Loading suggestions…</p>
  <ol class="suggestion-list" id="suggestion-list"></ol>
  <details class="suggestion-manage" id="suggestion-manage">
    <summary>Manage</summary>
    <form class="suggestion-login" id="suggestion-login">
      <label class="suggestion-label" for="suggestion-password">Password</label>
      <input id="suggestion-password" type="password" autocomplete="current-password" required>
      <button class="suggestion-button" type="submit">Log in</button>
      <p class="suggestion-status" id="suggestion-login-status" role="status"></p>
    </form>
  </details>
</div>

# FAQ

### Can Aliucord be used with the new Discord UI?
No. Aliucord can only be used with 126.21 Discord version and the devs won't update the base version to a newer one due to several reasons (a list can be found [here](/Aliucord/#old-ui)). This doesn't mean Aliucord is abandoned, it is still actively maintained and plugins are still being created and worked on, along with backports of features from new Discord. You can use [another client](https://github.com/Discord-Client-Encyclopedia-Management/Discord3rdparties) that uses the new version if you prefer it.

Note: You can still make Aliucord look a lot like new Discord with [Fixes](#fixes): turn on **Modern layout**, **Newer icons** and **New themes** in its settings. See [UI](#new-ui) for what each one does, and how to get the font too.

### What features from new Discord have been backported? and which ones are missing?
See [this list](/Aliucord/#backports) for backported features and [this one](/Aliucord/#missing-features) for missing features.

### Is tracking & telemetry disabled / is there a no track plugin?
Yes, NoTrack is part of the CorePlugins. Crashlytics, Adjust, Discord analytics and Spotify analytics are all disabled.

### Is Aliucord safe? does it have any virus or can i get banned for using it?
Aliucord is completely safe & open source. It has been the most popular Discord client mod for many years already, and there's no case of someone being banned for using it nor getting hacked. Just don't install unofficial plugins that might abuse the API or steal your credentials (and don't share your token).

### Google Play Protect says Aliucord is potentially harmful
Every Android app is signed with a signature by its developer. This way Android can confirm an apk comes from a credible source and wasn't tampered with. Because Aliucord is built locally on your device, that also means it is signed locally on your device, with a signature created just for you (can be found at Aliucord/ks.keystore). This means that the signature of your Aliucord app is unique and Google doesn't recognise it. That's why it shows you a warning that this app is from an untrusted developer. Thus, you can safely ignore the warning.

### Duckduckgo anti tracker / Other anti tracker says Aliucord contains trackers even though its supposed to block them
Most of these apps simply check for the existence of tracking libraries inside the app. Aliucord still contains discords tracking libraries, removing them entirely would be virtually impossible. Instead, we simply disable them or patch them to do nothing. So while anti tracking apps still flag Aliucord, tracking is disabled as much as possible. The only tracking that is still enabled is essential for basic functionality, for instance Google firebase is required for notifications to work as that is how discord sends them to your phone.

### Why does Aliucord crash several times when i open it?
It's a bug in the part of Aliucord that lets plugins change the app, and it happens before plugins load, so no plugin can fix it. The [Aliucord patcher](patcher/) (beta) makes an Aliucord with an experimental fix for it. Pick "Update" there to stay logged in.

### Why is Aliucord starting so slowly?
First reason is most likely MessageLogger plugin, this plugin has a database which can make your app slower if it gets big. To clear it go to the plugin settings and click both clear edited messages and deleted messages. If this didn't solve it or you don't even have the plugin installed, try clearing cache, app data or reinstalling Aliucord through the manager.

### I got the new experimental status notifications for when friends change their status, how do i turn it off?
Go into the notification settings for Aliucord (Settings app, not inside Aliucord) and go into notification categories. There you should find a setting called "other". Turn it off. If you don't see notification categories, go into advanced settings first and turn on "Manage notification categories for each app".

### I can't login because of 2FA
If you have logging issues due to 2FA you most likely have security keys added. You will need to remove them from an official Discord client. After that, you will be able to log in normally. Note that backup codes do not work either.

### Manager is failing on downloading step
Use a VPN (if you don't have one, ProtonVPN is free) or use another network. Some ISPs, such as all the ones in Turkey, block either our backend and/or GitHub.

### Manager is failing or is stuck on installing step
Your OS doesn't properly show install prompts. Cancel the install, enable "Keep Patched APKs" in settings, try to re-install, and once you get stuck again, then go back to settings to export the apk. You can then manually install the APK yourself.
