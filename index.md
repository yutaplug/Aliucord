# Aliucord documentation

<link rel="stylesheet" href="/Aliucord/assets/css/custom.css?v=dark-21">
<link rel="icon" type="image/svg+xml" href="/Aliucord/assets/favicon.svg">
<script src="/Aliucord/assets/js/sections.js?v=3" defer></script>
<script src="/Aliucord/assets/js/suggestions.js?v=11" defer></script>

<nav class="section-selector" aria-label="Documentation sections">
  <span class="section-selector-label">Choose a section</span>
  <div class="section-links">
    <a href="#beginner-guide">Beginner guide</a>
    <a href="#backports">Backports</a>
    <a href="#changelog">Changelog</a>
    <a href="#forks">Forks</a>
    <a href="#missing-features">Missing features</a>
    <a href="#new-ui">New UI</a>
    <a href="#old-ui">Old UI</a>
    <a href="#sounds">Sounds</a>
    <a href="#theming">Theming</a>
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
|Embed playing|[PlayEmbeds](https://github.com/yutaplug/yutaplugins/raw/builds/PlayEmbeds.zip)|
|Nick command|[SlashNick](https://github.com/rushiiMachine/aliucord-plugins/raw/builds/SlashNick.zip)|
|Webhooks|[EditWebhooks](https://github.com/c10udburst-discord/aliucord-plugins/raw/builds/EditWebhooks.zip)|
|Delete embed|[DeleteEmbeds](https://github.com/c10udburst-discord/aliucord-plugins/raw/builds/DeleteEmbeds.zip)|
|DMTabsV2|[DMTabs](https://github.com/OmegaSunkey/awesomeplugins/raw/builds/DMTabs.zip)|
|Remove attachments individually|[AttachmentRemover](https://github.com/RazerTexz/My-plugins/raw/builds/AttachmentRemover.zip)|
|Silent messages|[SilentMessages](https://github.com/RazerTexz/My-plugins/raw/builds/SilentMessages.zip)|
|Copy channel link|[CopyLinks](https://github.com/LampDelivery/AliucordPlugins/raw/builds/CopyLinks.zip)|
|DM previews|[Glance](https://github.com/cillynder/Awoocord/raw/builds/Glance.zip)|
|Muting voice channels|[MuteVoiceAndStageChannels](https://github.com/Ushie/Aliucord-Plugins/raw/builds/MuteVoiceAndStageChannels.zip)|
|Persist message drafts|[PersistMessageDrafts](https://github.com/Ushie/Aliucord-Plugins/raw/builds/PersistMessageDrafts.zip)|
|Fix attachment limit|[AttachmentLimitFix](https://github.com/Ushie/Aliucord-Plugins/raw/builds/AttachmentLimitFix.zip)|
|Showing mentions inside muted-hidden channels|[ShowHiddenMutedChannelsWithMentions](https://github.com/Ushie/Aliucord-Plugins/raw/builds/ShowHiddenMutedChannelsWithMentions.zip)|
|Media channels|[MediaChannelFix](https://github.com/tsyqax/aliucord_plugins_tsq/raw/builds/MediaChannelFix.zip)|
|Media remix|[PhotoEditor](https://github.com/mantikafasi/AliucordPlugins/raw/builds/PhotoEditor.zip)|
|New icons|[NewIcons](https://github.com/mantikafasi/AliucordPlugins/raw/builds/NewIcons.zip)|
|Ignoring users|[IgnoreFeature](https://github.com/pilotbellyt-spec/AliucordPlugins/raw/builds/IgnoreFeature.zip)|
|Message requests|[MessageRequests](https://github.com/pilotbellyt-spec/AliucordPlugins/raw/builds/MessageRequests.zip)|
|Jump to top in forums|[JumpToTop](https://github.com/pilotbellyt-spec/AliucordPlugins/raw/builds/JumpToTop.zip)|
|Auto idle status|[AutoIdle](https://github.com/autodistries/aliucord-plugins/raw/builds/AutoIdle.zip)|
|Managing stickers in server settings|[ManageStickers](https://github.com/pilotbellyt-spec/AliucordPlugins/raw/builds/ManageStickers.zip)|
|Keep video playing when scrolling|[KeepVideoPlaying](https://github.com/secp192k1/Aliucord-Plugins/raw/builds/KeepVideoPlaying.zip)|
|Friend request codes|[FriendCodes](https://github.com/secp192k1/Aliucord-Plugins/raw/builds/FriendCodes.zip)|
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

# New UI

**How to get modern Discord interface (UI) in Aliucord**

This is not really possible due to Aliucord using an old Discord version. However, there are two themes ([DiscordRN Dark](https://discord.com/channels/811255666990907402/824357609778708580/1396601756187885659) or [Discord Midnight theme](https://discord.com/channels/811255666990907402/824357609778708580/1400698799600570398)) that replicate the color & font of it (the UI itself is not possible to replicate). You can also use NewIcons plugin and BetterFontScale with 16.5 size.

Alternatively, you can search for another modified Discord client that uses the new version instead of the old one [here](https://github.com/Discord-Client-Encyclopedia-Management/Discord3rdparties).

# Old UI

**Why does Aliucord use an old Discord version?**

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

# Theming

**Note:** Reading the [Documentation](https://github.com/Aliucord/documentation/blob/main/theme-dev) and using the [Theme maker site](https://aliucord.com/theme-maker) can help you make your own theme.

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

# UserPFP and BG

### UserPFP
- Make sure you have the plugin installed
- Join the [UserPFP server](https://discord.gg/userpfp-1129784704267210844)
- Read `#avatar-rules` before proceeding
- Go to `#request-here` and use the `/request` command
- Add the gif you want
- When it's accepted go to the plugin settings and click "Redownload databases"
- Restart Aliucord to see the changes

### UserBG
- Make sure you have the plugin installed
- Join the [UserBG server](https://discord.gg/ECg96KZ3Fh)
- Read `#usrbg-guide` before proceeding
- Use the `/bg` command in any channel that you can type in
- Add the image/gif you want
- Check `#userbg-log` to see if it has been accepted or not
- When it's accepted go to the plugin settings and click "Redownload databases"
- Restart Aliucord to see the changes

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
See edit history by long pressing the message.

### FakeDecor
Allow users to upload custom avatar decorations locally and through Decor API. Shares API with Vencord, meaning you can also see Vencord users avatar decorations.

### Fixes
Fixes what's broken in Discord 126.21 and backports features from newer Discord.

- **Essential** options are on by default.
- **Backports**, **Other** and **Layout** options are off until you turn them on (except Fixes in settings and Reactions sheet).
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

</details>

<details markdown="1">
<summary>Finding your way around the settings</summary>

- **Tabs:** Essential, Backports, Other and Layout, where every option can be turned on or off.
- **Search box:** above the tabs, finds any option.
- **Filter button** (top right): shows all, only enabled or only disabled options. It can also list the newest options first, hide the category bar while you search, and have each category open where you left it.
- **Changelog button** (next to the filter): shows what's new in each version.
- **Logs tab:** shares the app's log or saves it to Downloads, to send when something doesn't work. Your phone, versions, options and plugins are at the top. Tokens, passwords, emails, link parameters and IP addresses are hidden from shared logs.

</details>

**All options:**

<details markdown="1">
<summary>Essential</summary>

- **GitHub updater:** replaces Aliucord's updater, for both plugins and Aliucord itself. Updates come straight from GitHub instead of jsDelivr, so new versions show up right away, and each download is checked before it replaces the old version, which fixes plugins asking to restart over and over. When updates are found, a popup at the top of the app lists them: tap it to update, or swipe it away. It asks to restart after updating, and says what was updated after the restart, with its changelog. You can also get a phone notification, turn the popups off, or pause updates while on mobile data (the check runs once you're on Wi-Fi again). Updates and changelogs show when each version was released, "What's new" on the Aliucord card shows the changelog of every Aliucord version listed on this website, tapping an up-to-date plugin shows its changelog, and plugins you don't want updates for can be ignored. Replaces RawGitHubUpdater.
- **Voice and video calls:** makes voice calls, server voice channels, camera video and screen sharing work again, with the end-to-end encryption (DAVE) Discord now requires. Also adds the soundboard: you hear sounds others play, and the soundboard button in the call controls opens a picker with search and previews (Discord's default sounds, the server's own, and other servers' sounds, which need Nitro). Voice channel statuses show in the channel list and in calls, and you can set one by tapping the channel name at the top of the call screen. Mute Soundboard and Soundboard Volume are in Voice settings, and you can mute one person's sounds from their profile in a call. The call controls have a Voice Changer, with pitch, robot, radio and echo effects, sliders to tune each one, effect strength, mic volume and a Hear yourself switch to try it. When you start sharing your screen, pick its resolution (480p up to 1440p, or your screen's own) and frame rate (15, 30 or 60 FPS) instead of always 720p at 30 FPS; the choice is remembered, and the fix's options can skip the question. Two more options, off by default: "Ask before turning on the camera" asks you to confirm before your camera turns on in a call or you join a voice channel with video, and "Swipe up for voice settings" opens the Voice & Video settings when you swipe up a second time on the call controls. Type /davevoice in a call to see its status and the privacy code. Replaces DaveVoice. Don't use it together with Awoocord's VoiceE2EE.
- **Font scaling:** fixes the font scaling option in Appearance not changing the size of text. Replaces FontScaleFix.
- **Friend requests:** fixes sending friend requests by username and accepting friend requests. Replaces FriendFix and FriendRequestFix.
- **Settings:** fixes who can send you friend requests (Privacy & Safety) and the options in Text & Images and Accessibility, like playing GIFs and animated emojis, not saving or going back after a restart. Replaces SettingsFix.
- **Message links:** opens message, channel, forum post and server links in Aliucord instead of the browser, opens messages in threads and forum posts that aren't loaded yet, and fixes jumping to a message sometimes scrolling to the end of the chat instead. Replaces MessageLinkFix.
- **Mentioned users:** fixes mentions of users Discord hasn't loaded yet showing as @invalid-user. They show the user's server nickname or display name, and users that don't exist anymore show as @unknown-user. Replaces ValidUser.
- **Search history:** fixes cleared search history coming back after an app restart. Replaces SearchHistoryFix.
- **Server sheet:** fixes the server sheet sometimes opening scrolled down, with its buttons over the banner, or see-through. Replaces ServerSheetFix.
- **Server nickname:** fixes not being able to change your server nickname without Nitro. Replaces ServerNicknameFix.
- **Server settings:** fixes the bans list and audit log not loading in server settings, and invites with newer durations (like 30 days) not showing or counting down (they showed 00:00:00:00). Replaces ServerSettingsFix.
- **Delete server:** fixes deleting a server failing with "You are unauthorized to perform this request" when you have 2FA.
- **Server long press:** fixes holding a server or folder: its menu no longer closes by itself when you let go, and moving your finger after the menu opens drags it, instead of sliding the server list with the menu still open.
- **QR code login:** fixes logging in on a computer by scanning its QR code when your account has 2FA or asks for your password. Replaces QRCodeLogin.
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
- **Plugin menus:** fixes menus and popups from plugins doing nothing after you open and close another screen, like settings, search or an image.
- **Keyboard in read-only channels:** stops the keyboard from opening in channels you can't send messages in, like after holding a message.
- **Edited messages:** shows edits right away, including your own and in channels opened at an older message (like a pinned message), instead of only after the chat refreshes or the app restarts. Replaces FixEditUpdates.
- **Copy text:** "Copy Text" copies messages as they were written, with their Markdown, mentions and emojis, instead of the plain text you see. Replaces CopyWithMarkdown.
- **Emojis with the same name:** fixes typed emojis like :Cat: being sent as text when another emoji has the same name with other capitals (:cat:), or the same name as a built-in emoji. Replaces FixEmotes.
- **Full bios:** shows the whole About Me in profiles and the profile editor, instead of cutting it off after six lines. Replaces FullBio.
- **Swiping out of forum posts:** forum posts opened from their forum swipe to the channel list, like posts opened from the channel list.
- **Archived threads:** fixes archived threads showing as #deleted-channel after restarting the app, and not opening when tapped, also from search results. Inactive threads leave the channel list after the time in their archive settings, like newer Discord, unless they're unread, mention you or are open.
- **In-app notifications:** tapping a notification at the top of the screen (a message from a server or DM while you use the app) opens it, and they no longer close as soon as they show up with Battery saver or animations turned off.
- **Plugins page filter:** adds All, Enabled and Disabled tabs under the search bar of Aliucord's Plugins page, to see only the plugins you have on or off.
- **Debug log:** Aliucord's Open Debug Log opens a debug log you can search, narrow down to warnings or errors, and share, save or copy with private data hidden. Tap an entry to see all of it. Replaces Logcat.
- **Tapping emojis and links:** fixes tapping an emoji, link or mention in a message opening the one next to it.
- **Role names in the member list:** fixes a renamed role keeping its old name in the member list until the app is restarted.
- **Copy message link:** replaces Share in the message menu with Copy Message Link, which copies the message's link like newer Discord. Replaces CopyUrlInsteadOfShare.
- **Plugin browser:** adds Browse Plugins to the Aliucord section of User Settings: every plugin in Aliucord's plugin repository, on the same cards as the Plugins page. Search them, filter by status (installed, not installed, updates available) or developer (tap a developer's name on a card to see only their plugins), sort them by name, developer or repository, and install, update or uninstall them in one tap, without restarting. Plugins whose feature a Fixes option that's on already has are hidden (a switch shows them). Replaces PluginRepo and PluginWeb.
- **Scroll position when loading older messages:** scrolling up in a long chat no longer jumps you down to messages you've already read when older messages load.
- **Creating threads:** create threads whenever you have the permission, also in read-only channels, where the Create button was missing. Messages in threads follow the Send Messages in Threads permission, like Discord today.
- **Plugin install buttons:** plugin zips sent in chat get an Install button under the file, and links to a plugin zip on GitHub get a plugin card with one under the message, so you don't have to hold the message and use its menu. Like Aliucord's menu, only in the Aliucord server's plugin channels, unless "Install plugins from anywhere" is on.
- **Screen sharing prompt:** on Android 14 and newer, sharing your screen no longer asks "Share your screen with Aliucord?" again whenever you move around the app or turn your phone during the stream.
- **View raw messages:** adds Copy Raw and View Raw to the message menu. View Raw opens a page with the message's text as it was typed (markdown, mentions and emoji codes included) and all of its data as JSON, with buttons to copy either; Copy Raw copies that text right away. Either can be hidden in its options. Replaces ViewRaw.
- **New badges:** profiles show all their badges, like Quest, Orbs and Account Age, with their icons, plus Aliucord's developer, contributor and donor badges, each shown once even when another plugin adds them too. Without it, current Aliucord shows only the three oldest Discord badges and newer badges are blank. Replaces NewDiscordBadges and ModernNitroIcons.
- **View main profile:** adds View Main Profile to the ⋮ menu of a profile opened in a server, to see the person's own profile instead of their server profile.
- **Copy media:** replaces Share in the top bar of the fullscreen image and video viewer with Copy: tap it to copy the media's link, hold it to copy the picture or video itself, ready to paste in other apps. The "Separate buttons" option makes them two buttons, Copy Link and Copy. Replaces CopyInsteadOfShareImages and ImageToClipboard.
- **Theme settings shortcut:** if you have the Themer or Themes plugin, it shows up in the Aliucord section of User Settings, under Plugins, and opens its settings in one tap.
- **GIF loading spinner:** GIFs in the GIF picker that are still loading show a spinner instead of an empty box, and ones that couldn't load show a warning icon.
- **Klipy search label:** the GIF picker's search bar says Search Klipy instead of Search Tenor, since Discord's GIFs come from Klipy now.
- **Links with parentheses:** links that end in a parenthesis, like Wikipedia's, keep their last ")" instead of opening a page that doesn't exist, also in masked links ([text](link)), and links in <> (no embed) show as links instead of text with brackets.
- **Spoiler images:** hidden spoiler images get rounded corners like other images, and a cover exactly as big as the image (so small images aren't shown stretched). The blurred preview is the Blurred spoilers fix in the Layout tab.
- **Enable or disable all plugins:** adds Enable all plugins and Disable all plugins to the ⋮ menu of Aliucord's Plugins page, each after a confirmation listing the plugins it changes. Fixes and Aliucord's built-in plugins are left as they are, and plugins Fixes replaces stay off.
- **Server security alerts:** AutoMod's raid alerts, when many people join or mention at once, say what was detected and list the details (join attempts, DMs sent, when, how it was resolved) instead of showing a blocked message with "null", and the security actions messages (turned on or off, raid or false alarm reported) show instead of "Message could not be loaded."
- **Display names in calls:** people in voice channels, calls and stages are shown by their display name when they have no server nickname, instead of their username, like everywhere else.
- **Open at the first unread message:** opening a channel with many unread messages starts at the first of them, at the top of the screen, instead of somewhere in the middle of them.
- **Remember chat position:** coming back to a channel returns to where you were in it, also after jumping to an older message from search, a reply or a link, instead of a few messages below it or the newest message.
- **Custom emojis in your status:** a custom status with a server's emoji (Nitro) is saved the way newer Discord saves it, instead of leaving your status empty.
- **Joining servers with rules:** fixes "Oops! Looks like that didn't work" when joining a server that asks you to agree to its rules first. Complete now joins the server and opens it.
- **Emoji and sticker server icons:** scrolling the row of server icons at the bottom of the emoji and sticker pickers no longer closes the picker when your swipe is a bit slanted.
- **Reply previews:** replies to a GIF, an image or video link, or a forward of one say "Tap to see attachment" above them instead of nothing. Tapping a reply to someone you blocked tells you to unblock them first, like newer Discord, instead of jumping to a wrong message, channel or server.
- **Policy updates screen:** the screen about Discord's updated terms and policies closes with one tap on Got it, instead of coming back until you tap the button many times.
- **Copy token:** a Copy Token button in My Account, under Delete Account. It warns you before copying: anyone with your token has full access to your account, so never share it.
- **Lock threads:** adds Lock Thread and Unlock Thread (Lock Post in forums) to the menu that opens when you hold a thread, if you can manage threads. In a locked thread, only people who can manage threads can send messages or open it again once it's archived.
- **Keep the screen on during videos:** the screen no longer turns off while a video is playing, in the chat or in fullscreen. It turns off as usual once the video is paused or over, and GIFs don't keep it on. Replaces Caffeinate.
- **Reply to welcome messages:** the menu of the messages shown when someone joins a server has Reply, and Swipe to reply works on them too.
- **Hide chat box in read-only channels:** in channels you can't send messages in, only the "You do not have permission" message shows, without the chat box's buttons and text field showing through it with transparent themes.


</details>

<details markdown="1">
<summary>Backports</summary>

- **Slash commands:** brings back bot slash commands: type / to see and use the commands of the server's bots, of a bot in its DM, and of apps added to your account or to a group DM, like newer Discord. Aliucord's own commands keep their section. Replaces SlashCommandsFixBeta.
- **Bot message layouts:** shows the newer layouts bots send messages with (Components v2): text, images, videos and galleries, files, separators, and boxes with a colored bar, with their buttons. Link previews made the same way, like a card with buttons under a link, show too, and so do forwarded bot messages. Videos in galleries play right in the chat: tap the play button, or anywhere else to open them fullscreen. Shared Checkpoint cards (Discord's yearly recap) show as a card with the voice time, messages, top server, emojis and games. Replaces ComponentsV2Beta.
- **Forms:** shows the forms bots open in the current format: fields with labels and descriptions, choices, radio buttons, checkboxes, file uploads and text.
- **Markdown:** newer Discord markdown: #, ##, ### headers, -# subtext, hyperlinks, bulleted, numbered and nested lists, ```ansi and ```diff code blocks with their colors, hex colors, command mentions, and game mentions that open the game's profile. Also fixes code blocks and broken posts in forums, lets each heading have its own color (from Discord's color picker) and size (with a slider), and adds a copy button to code blocks: tap one to copy its code. Replaces MarkdownFix and CopyCodeBlocks.
- **Discord links:** shows links to Discord channels, messages and files as mentions with their names, like newer Discord. Replaces NewLinks.
- **@game mentions:** type @game and a game's name in the chat box to mention a game. Replaces GameMentions.
- **@time timestamps:** type @time (optionally followed by a time, like @time 5pm) to insert a timestamp that shows in everyone's own time zone. Replaces Time.
- **Image descriptions:** shows image descriptions (alt text) on images, and on the images of embeds and link previews, and lets you add one to images you send. Replaces ImageDescriptions.
- **Forum tags:** lets you pick tags when creating a forum post, and change a post's tags from its long-press menu, with newer Discord's tag picker (tags as chips) and New Post screen. Replaces ForumTagFix.
- **Notification settings:** the Notifications settings page has newer Discord's options: reactions, friends, events, badges and waking the screen. Replaces Notifications.
- **Report menus:** reports messages with Discord's current report categories and questions instead of the old report form. Replaces ReportForm.
- **Report Raid:** adds Report Raid to the server menu of Community servers you moderate, to tell Discord your server is being raided. Replaces ReportRaid.
- **Profile connections:** shows connection details (member since, Steam games, Reddit karma, followers) and icons for newer connection types on profiles. Replaces ConnectionInfo.
- **300-character bios:** lets your About Me and server profile bios be up to 300 characters instead of 190. Replaces Bio300.
- **Leaderboard messages:** shows the server gaming leaderboard's messages (a new week, a new 1st place, the weekly winner) instead of "Original message was deleted".
- **Yourself in voice channels:** shows you in a voice channel's member list and its voice sheet, greyed out, when you're in it on another device.
- **Voice channel menu:** long-pressing a voice channel opens the channel menu like a text channel, with Copy Link, for everyone. Replaces VoiceChannelMenu.
- **Paste images:** lets you paste images from the clipboard into the chat box as attachments.
- **Fullscreen videos:** opening a video in fullscreen carries on from where it was playing in the chat, or where you left it the last time you opened it, instead of starting over.
- **Text file previews:** shows the first lines of text files sent in chat (like .txt, .log, code and config files) under their card. Tap the preview to see more, and scroll it. Replaces TextFilePreviews.
- **Audio player:** play audio files and voice messages sent in chat right in the chat, like newer Discord: one compact line with a round play button, the file's name and size over a progress bar, the time left and the download button. Voice messages show their waveform, and you can tap or drag along it to seek. Each file continues where you left it until the app restarts. While audio plays and its message isn't on screen, a small floating player shows it with a play/pause button: tap it to go to the message, drag it to move it, and tap its X or drag it off the side to close it and pause ("Floating player" option). Playback pauses when you leave the app unless "Keep playing in the background" is on, and "Show position and length" shows 0:12 / 1:40 instead of only the time left. Its "Old layout" option shows the file card with a bigger player bar instead. Replaces AudioPlayer.
- **Newer emojis:** adds the emojis from Emoji 13.1 to 17.0 (like 🫠 🫶 🥹 🩷) to the emoji picker and messages, with skin tones. Options choose the newer or older look of 🥺 and 🥹. Replaces NewEmojis.
- **Forward messages:** adds Forward to the message menu: send a message on to one or more DMs, channels and threads at once, with an optional message. Star them there to keep them at the top; after them come the ones you opened most recently. "Go to the channel after forwarding" (off, also a switch in the Forward sheet) opens where the message went. Replaces ForwardMessages.
- **Message bookmarks:** Bookmark Message in the message long-press menu, and a bookmark button in Recent Mentions' top bar that shows your bookmarks as messages (tap one to jump to it). Bookmarks are saved to your account, like on newer Discord. Replaces MessageBookmarks.
- **Message reminders:** get reminded about a message later, from its long-press menu, with a notification when it's due. A clock button in Recent Mentions lists your reminders. Reminders are saved to your account, like on newer Discord. Replaces MessageReminders.
- **Close DMs:** Close DM in the sheet that opens when you hold a DM in the DM list, and Leave Group for group DMs. Replaces CloseDMs.
- **Pinned DMs:** pin DMs to the top of the DM list from the sheet that opens when you hold one, with a pin at the right of their row. Pins are saved to your account, like on newer Discord. Replaces DMPins.
- **Favorite channels:** favorite a channel from the sheet that opens when you hold it, like desktop Discord. It moves to a Favorites category at the top of its server (its X hides it in that server; Show Favorites in the server's sheet brings it back) and shows in a Favorites server under the Direct Messages button, with the favorites of all your servers; hold it to hide it or reset your favorites. The "Pinned channels" option also lets you pin channels: pins show in a Pinned category under Favorites in their own server, and "Pinned channels in Favorites server" lists them in the Favorites server too. Turning off "Close button on categories" removes the X from the Favorites and Pinned categories. Both are saved to your account and sync with desktop. Without Nitro, Discord keeps only 3 favorites on your account: the "Only on this device" option keeps them on your phone instead, with no limit, starting with a copy of your account's favorites. Replaces FavoriteChannels.
- **Friend nicknames:** give friends a nickname only you see, from the ⋮ menu on their profile. It's shown in DMs, their member list, the DM list and the friends list, and saved to your account like on newer Discord. Replaces FriendNicknames and NativeFriendNicknames.
- **Account switcher:** switch between your accounts from the button in the settings' top bar, or from the status picker (hold your avatar in the bottom bar; also works with StatusSheetPlus). Accounts you log in to are added by themselves (Add Account shows the login screen), switching never logs you out of the others, each account keeps its own collapsed channel categories, and the login screen has a Saved Accounts button. Its options can export your accounts to a file (with a warning, since it holds their login tokens) and import them on another device. Replaces AccountSwitcher.
- **Display name and pronouns:** change your display name and pronouns from Edit Profile, and your pronouns in each server from its server profile, like on newer Discord. When Discord asks for a captcha, it opens Discord's own captcha and saves once it's solved. Replaces ProfileIdentity.
- **Devices:** a Devices page in User Settings, like newer Discord: see every device logged in to your account (its system, app or browser, approximate location and when it was last used) and log out of any of them, or of all of them except this one. Asks for your 2FA code (or password) when Discord wants you to confirm. Replaces Devices.
- **Voice messages:** a microphone button by the chat box opens a sheet to record a voice message, or to turn an audio file into one, sent as a real voice message (with its length and waveform, and as a reply when you're replying). The button can sit inside the chat box instead, or be hidden and replaced by the /voice command. A Quality option picks 32, 64 (default) or 96 kbps, and "Hold to record" works like newer Discord: hold the button to record, let go to send, or slide left to cancel. Replaces VoiceMessages.
- **Emoji skin tones:** pick a skin tone from the hand next to the emoji picker's search bar, like newer Discord. Emojis with skin tones are shown, sent and suggested while typing in it, recently used emojis included, and it's saved to your account.
- **Media groups:** a message's images and videos are shown together in a grid instead of one under another, like newer Discord, and GIFs play in it. Opening one shows them all as thumbnails along the bottom (they hide with the top bar when you tap the picture), and you can swipe between them, or swipe up or down to close it (can be turned off). Spoilered ones stay covered until you tap them. Replaces GroupMedia, MosaicFork and SwipeMediaViewer.
- **Call time:** shows how long the call in a server voice channel has been going, in green at the right of its row in the channel list, counting up every second, in Discord's monospace font. Replaces TotalCallTime.
- **Message apps:** Apps in a message's menu and in the ⋮ menu of profiles lists the apps' message and user commands you can use there (in servers, DMs and group DMs, also apps added to your account), in a sheet. Apps with two or more actions are one row that opens to list them (an option), and a search bar at the bottom finds apps and actions. Replaces MessageApps.
- **Server discovery:** a Discover button (a compass) under Add a Server in the server list opens Discover, like newer Discord, with Servers and Apps tabs. Servers shows featured servers or a category's as cards with their picture, badge and member count, and searches public servers; tap one to preview it and join. Apps browses and searches Discord's app directory by category, and an app's page adds it to your account or to a server you manage. Replaces ServerDiscovery.
- **Super reactions:** super reactions show as their own chips, before the normal ones, in their colors (outlined when one is yours), and tapping one adds or removes your super reaction. When reacting, a button next to the emoji picker's search bar sends the emoji you pick as a super reaction. Sending needs Nitro. Replaces SuperReactions.
- **Apps and activities:** newer Discord's app launcher, and activities like Wordle to play with others. Open it from the compass in the chat box, the Apps tab in the chat box's + menu, Activities in a call's controls (after Invite) or the button at the top of a voice channel's sheet. It shows your recent commands (synced with your account), the apps in this server or chat, and Discord's app directory (Promoted, then categories like Puzzle Games), and its search finds commands and apps. An app's page has Play for an activity, Add App, and its commands (tap one to put it in the chat box). In a call it shows activities only. Activities also start from the app itself in a chat (its Play button or its command, like /wordle). Their bar shows who's playing, as small avatars (with their decorations) next to the leave button. Minimize one to keep using the app while it runs in a small window you can move around. Hold any of the buttons to hide the chat box button, the call row or the + menu tab (with the chat box button hidden, the /apps command opens the launcher), to move the chat box button before the gift button, or to pick the icon of the chat box and call buttons (compass, controller or the + menu's Apps icon). Replaces ActivitiesV2.
- **Recent avatars:** changing your avatar in User Profile shows your six most recent profile pictures, synced with Discord. Tap one to use it again (saved with Save, like a picked picture), or hold it to remove it from the list. Replaces RecentProfilePictures.
- **Delete app replies:** delete an app's reply to a command or app you used, in servers and DMs, like in newer Discord.
- **Profile effects:** names show the font, colors and effect people picked (display name styles) in DMs, the friends list and profiles, and role gradients in servers; profiles show their profile colors, profile frame and animated profile effect. The GTA VI font is included. Each can be turned off in its options. "Full names in chat" (off) shows long names above messages in full, with their tags and time on the line under them. Replaces ProfileEffects.
- **Member since:** profiles get a Member Since section after the bio, like newer Discord: when the account was made and, in a server, when they joined it. Tap it to switch between dates and how long ago ("3 years ago"). Its "Last message" option adds when they last wrote in that server or DM, and "Number of days" adds how many days ago each date was ("Sep 22, 2020 (2,265 days)"). Replaces UserDetails and BetterUserDetails.
- **Profile board and wishlist:** profiles with a board or a wishlist get Profile, Board and Wishlist tabs (each only when they have it), in the profile's colors. The Board tab shows their favorite game and games in rotation (with comments and tags), the games they like and want to play (as a grid of box art, like newer Discord; tap a game to open its game profile), and app widgets like a Steam profile or anime list with their stats. The Wishlist tab shows the Shop items they wish for as picture tiles like newer Discord's app (tap one for its name), with items they own marked ("Wishlists" option). Replaces ProfileBoard.
- **Synced favorites and recents:** your favorite emojis and GIFs and your most used emojis and stickers come from your Discord account, like on newer Discord and desktop, and what you favorite or use here is saved there too. The GIF picker gets a Favorites category with a search box, and a GIF opened from the chat has a star in the top bar to favorite or unfavorite it. Hold a GIF in the picker to add it to your favorites (or remove it) or copy its link. The "Favorite any media" option puts the star on every picture and video too; like newer Discord, they're saved to your account with your GIFs and show under Favorites. GIFs that are AVIF pictures (like fixvx's) show as a still of their first frame on Android 12 and later. Frequently Used emojis and recent stickers keep their order while the picker is open, so nothing moves under your finger, and update when you close it (the "Update recents when the picker closes" option). Favorite emojis stop at Discord's limit of 100. The "Don't add used emojis to Frequently Used" option stops counting the emojis you use. Replaces Frecents.
- **Forum search and filters:** a bar above a forum's posts, like newer Discord: a search box that finds posts by title (archived ones too), a Sort button (Recent Activity or Creation Time) and a Tags button that shows only posts with any or all of the tags you pick.
- **Friends search and tabs:** a search box and Online, All and Pending tabs pinned under the Friends screen's title. The search looks through friend nicknames, display names and usernames, and the Pending tab shows how many requests are waiting.
- **Collapsible emoji sections:** tap a server's name in the emoji picker (or a category's, like Favorites) to collapse its emojis, and tap again to open them; an arrow after the name shows which way it is, like desktop. They stay collapsed after a restart, and searching still finds their emojis.
- **Leave groups silently:** adds "Leave without notifying other members" to the Leave Group dialog, like newer Discord, so the group gets no message that you left. Its "Checked by default" option starts it checked.
- **All activities on profiles:** profiles show every activity someone has (games, Spotify, ...) instead of only the first one. Turn off "Show all activities" to keep the others behind a "Show more" row. Like newer Discord, only one game shows when someone has several running, and an activity sent more than once (the same song, for example) shows once.
- **Activity in status lines:** the line under names in the member list, DMs and friends shows the song, video or game with newer Discord's green icon (and its Activities icon for Discord activities like Wordle), then the custom status (♫ Song • status), like newer Discord, instead of only one of them.
- **Larger group DMs:** with Nitro, add up to 25 people to a group DM instead of 10, like newer Discord, with a Nitro icon next to the group's member count. Discord is still rolling this out, so until your account has it, adding more than 10 is refused.
- **Enhanced role colors:** give a role a gradient or Holographic color in Server Settings > Roles, like newer Discord, in servers that can use them: a Style row under Role Color picks Solid, Gradient or Holographic, and a Second color row picks the gradient's other color. Its "Local style" option shows every colored role in the servers you pick as a gradient or Holographic, only on your phone; that's drawn by Profile effects, so it needs that on too.
- **New themes:** newer Discord's themes on the Appearance page, in place of its Light and Dark buttons: Light, Ash, Dark and Onyx, and the Nitro themes with their gradients (Blurple Twilight, Sunset, Chroma Glow and the rest), the gradient showing behind the chat, lists and sheets. An "Old dark theme" switch there goes back to Discord 126.21's own dark colors, on this device only, and picking a theme turns it off again. The theme is synced with your account (follows "Sync across clients"); Nitro themes only with Nitro, and without it they stay on this device. The app's colors change on every Android version; on Android 10 and older, a new theme's colors show after restarting the app (a Restart button comes up). It works together with the Themes plugin (1.0.11 or later): your custom theme's colors and background win and New themes colors the rest, so an accent, icon or font theme can be used with Ash, Onyx or a Nitro gradient (with a custom background picture, the gradient isn't shown). It stays off while the Themer plugin or an older Themes is enabled; turning it on asks, then disables them. Replaces NewThemes.
- **Muted and deafened in DM calls:** in DM and group DM calls without video, a badge on each person's avatar shows when they're muted or deafened, like newer Discord.
- **DM header profile:** a DM's header shows the person's avatar (or the group's icon, as in the DM list) instead of the @ icon, and their custom status or activity under their name, like newer Discord. Replaces ProfileInHeader and AvatarInHeader.
- **New member badge:** a green flower next to the name, in chat, of people who joined the server in the last 7 days, like newer Discord. Tap it to see what it means. Replaces NewMemberBadge.
- **Unread pins:** a blue dot on the Pins button, above the member list, when a channel has pinned messages you haven't seen yet, like newer Discord. Opening the pins clears it, on your other devices too. Restart the app after turning it on.
- **Onboarding and Browse Channels:** community servers get a Browse Channels row in their channel list, where you follow the channels and categories you want to see, with a search. The others leave the channel list and no longer make the server unread; Show All Channels, in the menu under the server's name, brings them all back. In servers with questions the row is Channels & Roles, where you can change your answers, and the server asks its questions when you join. Until you answer them, a bar that opens them takes the place of the chat box. Replaces Onboarding and ChannelBrowser.
- **Rules channel icon:** a server's rules channel has newer Discord's book icon instead of a #, in the channel list, at the top of the chat and in the channel's details. Pick the new or the old book, or let it follow the NewIcons plugin. Themes made for the Themes plugin can replace it. Replaces UITweaks.
- **Modern channel list:** a server's channel list looks like newer Discord's, with the server's name under its banner, the member count, Search, invite and Events buttons, the boost bar in servers that show it, and category names without capitals. The header stays on top while you scroll, and community servers get the word Community and a house icon (a globe for discoverable ones), also in the sheet that opens from the server's name. Tap the invite button for the invite menu, or hold it to copy an invite. Each part can be turned off in its options, where you can also show how many members are online.
- **Discoverable label:** shows "Discoverable" under the channel's name at the top of the chat when messages in the channel can be shown on web pages.
- **Clone channel:** hold any channel you can see and tap Clone Channel to make a copy of it, in its own server or in another one where you can manage channels. The copy keeps the topic, permissions, category and other settings, without the messages. In another server it's made outside any category and only keeps the permissions for @everyone, since the roles aren't there. Holding a voice channel opens that menu too. Replaces CloneChannels.
- **Search filters:** newer Discord's filters for searching messages: before, during and after a date (with a date picker), pinned, authorType, fileType, fileName, linkFrom, has: poll and has: forward, and sort: newest, oldest or relevant. They're suggested while you type, and searching for words like "linked" or "files" no longer splits them. Replaces Scout.
- **Message grouping:** messages someone sends within a few minutes stay under one name and picture, also around images, embeds, stickers and mentions, and however many there are. Replaces Clump.
- More backports coming soon...


</details>

<details markdown="1">
<summary>Other (off until you turn them on)</summary>

- **Instant messages:** messages you send show up right away, without animations, flickering or jumping while they're sent. Its "Grey out messages being sent" option keeps Discord's grey on a message until it's sent. Replaces InstantMessages.
- **Paste stickers:** picking a sticker puts it in the chat box instead of sending it right away, so you can add a message. Works with FakeStickers too: its sticker link goes with your message. Replaces StickerPaste.
- **Message menu in search:** holding a message in search opens its menu, like in chat, instead of jumping to it. Tapping still jumps to the message.
- **Darker images in search:** fixes images and videos in search results looking darker when searching in DMs.
- **Keep channel list scroll:** remembers how far each server's channel list was scrolled, even after restarting, and opens it there again. Replaces KeepChannelScroll.
- **Open menus fully:** menus that slide up from the bottom, like a message's long-press actions, open all the way instead of half-way, so you don't have to swipe them up. Handy with a mouse or keyboard.
- **Zoom into videos:** pinch to zoom into videos in the media viewer, drag to move around, double-tap to zoom in or out, or use the zoom buttons in the video's controls.
- **GIF and sticker cache:** keeps the GIFs you see in the GIF picker and stickers (in chat and the sticker picker) on your phone, so they show right away next time instead of downloading again. Its options set how much space it uses (100MB to 2GB, or unlimited), how long it keeps what you haven't seen (forever, or a day to 3 months), and have a Clear cache button.
- **Emoji cache:** keeps the custom emojis you see on your phone, so they show right away instead of downloading again. Its options set how much space it uses (50MB to 1GB) and have a Clear cache button.
- **Paste GIFs into the chat box:** picking a GIF puts its link in the chat box instead of sending it right away, so you can add a message. The GIF picker stays open, or closes after picking (always, or only after a search) with the "After picking a GIF" option. Replaces AppendGifAsUrl.
- **Silent typing:** others don't see "is typing..." while you type. Its "Keyboard button in the chat box" option adds a keyboard button before the emoji button to turn it on and off (crossed out while it's on). Options make it see-through, hide it while you type, and turn off the message shown when you tap it. Replaces BetterSilentTyping and BestSilentTyping.
- **No delete confirmation:** Delete Message in a message's menu deletes it right away, without asking if you're sure. Replaces 1ClickDelete.
- **Hide blocked messages:** messages from people you blocked are hidden completely, instead of showing as "blocked messages" you can tap to see. Replaces HideBlockedMessages.
- **No number highlighting:** numbers in messages and channel topics aren't turned into blue phone number links. Links and emails still work. Replaces NoLinkify.
- **Show spoilers:** spoilers are shown right away, without tapping them: text, images, videos and embeds. Replaces AutoShowSpoilers.
- **No embed copying:** holding the text of an embed, like a link preview, no longer copies it. Replaces NoCopyEmbeds.
- **Tap tap:** double-tap a message to reply to it, or to edit it when it's yours. Options: "Edit your own messages" (on; off replies instead), "Open the keyboard" after the double tap, and "Delete messages" (off), which makes a double tap on a message you can delete ask to delete it instead (only your own messages, unless you turn off "Delete only your own messages"). "Double tap speed" picks how quickly the second tap has to follow (200 to 700 ms), and "Hide the buttons in the message menu" hides the button a double tap already does. Replaces TapTap.
- **Swipe to reply and edit:** swipe a message from right to left to reply to it, and swipe your own message further to edit it (an option edits it with a short swipe instead, and "Only my own messages" leaves other people's alone). Works on bot message layouts and buttons too. Replaces SwipeToReplyAndEdit.
- **Skip Hold Up for links:** opens links straight in your browser, without Discord's Hold Up prompt asking if you're sure. Replaces LayoutController and AlwaysTrust.
- **Hide incoming calls:** incoming calls don't ring: no ringing screen, sound or notification. You can still join a call from its DM. Replaces BlockCalls.
- **Copy user info:** adds Copy User Info to the ⋮ menu of profiles, opening a menu to copy their username, display name, bio, custom status, or profile picture or banner link, or download those pictures. In a server, their server nickname, bio, profile picture and banner too, when they have them. Your own profile has a copy button in the same place that opens it for you. Replaces CopyUserInfo.
- **Reverse image search:** hold the Open in Browser button in the fullscreen viewer (a tap still opens the picture in your browser), or pick Search Image in a message's menu, to find where a picture comes from. TinEye and trace.moe (which finds the anime scene a picture is from) show their results in a sheet in the app; Google Lens, Bing, Yandex, SauceNAO and IQDB open in your browser. A search lists them to pick from, or the "Search with" option always uses one, and results have "Search elsewhere". Tap a result to open its page, or hold it to copy the link. Replaces ReverseImageSearch.
- **Mark all as read:** hold the Direct Messages button at the top of the server list to mark all your DMs, or all your servers (with their threads and forum posts), as read. Replaces ReadAll and ReadAllButton.
- **Install plugins from anywhere:** install plugin zips and links from any server, channel or DM, not only the Aliucord server's plugin channels: from the message and link menus, and with Plugin install buttons, which ask first for plugins nobody there has checked. Replaces PluginDownloaderEverywhere.
- **Device status:** status dots show the device someone is on (a phone, a computer or a browser) in their status's color. Replaces BetterStatusIndicators.
- **View profile pictures:** tap the avatar (decorations included) or banner in someone's profile, or a server's icon or banner in its profile, to see it in full screen. Replaces ViewProfileImages.
- **Hide server banners:** profiles show the person's own banner instead of the banner they set for that server.

</details>

<details markdown="1">
<summary>Layout (off until you turn them on, except Fixes in settings and Reactions sheet)</summary>

The Hide options are grouped behind one "Hide elements" row in the Layout tab (search still finds each one).

- **Hide gift button:** hides the Nitro gift button next to the chat box. Replaces LayoutController.
- **Hide invite button:** hides the Invite members button at the top of a server's channel list. Replaces LayoutController.
- **Hide Find your friends:** hides the Find your friends card at the top of the friends list.
- **Hide DM search bar:** hides the search bar at the top of the DM list. Replaces LayoutController.
- **Hide server banners in the channel list:** hides the server's banner at the top of its channel list. Replaces HideServerBanner.
- **Hide call buttons:** hides the voice and video call buttons, with a switch for each place: the DM top bar, the DM member list, profiles and the friends list. Replaces HideCallButtons and LayoutController.
- **Hide call logs:** hides the messages about ended and missed calls in DMs and group DMs. A call that's still going keeps its message, so you can join it.
- **Hide moderation buttons:** hides Manage User, Timeout, Kick and Ban from profiles, and Remove From Group in group DMs, each with its own switch (all on). When nothing is left, the empty card goes too. Replaces HideModActions.
- **Bigger media picker:** makes the media picker (the + button by the chat box) cover half, two thirds or almost all of the screen, so you see more photos and files at once.
- **Fixes in settings:** adds Fixes to the Aliucord section of User Settings, under Plugins, to open its settings in one tap. On by default.
- **Hide invite in member list:** hides the Invite members button at the top of a server's member list. Replaces LayoutController.
- **Reactions sheet:** shows who reacted to a message (hold a reaction, or Reactions in the message menu) in a sheet instead of a full screen, with tabs for each reaction and its super reactions. Names show in their role's color and server nickname, and with Profile effects on, in their name style. Tap someone to open their profile, or tap the open reaction's emoji (or hold any) to see the emoji's details. On by default. Replaces OpenProfileInReactions.
- **Channel list spacing:** less space between categories and between channels in the channel list, each set on its own.
- **Fully collapse categories:** collapsed muted categories also hide their voice channels with people in them (the one you're in stays), like they hide unread channels, with an optional small voice icon on the category while someone's there. Turn off "Only muted categories" to do it in every collapsed category.
- **Square server icons:** server icons in the server list are rounded squares like in newer Discord instead of circles, along with Direct Messages and folders. Pick how rounded their corners are, from square to very rounded, and whether unread DMs get them too. Replaces SquareServers.
- **Spaced channel names:** server channel names show with spaces instead of hyphens in the channel list and the chat's header, so plugin-support reads as plugin support. Only the look changes. Replaces CleanChannels.
- **Hide Create Group DM:** hides the Create Group DM button at the top of a DM's member list. Its "Also in group DMs" option hides the Add Friends to DM button in group DMs too. Replaces LayoutController.
- **Hide notes:** hides the Note box on profiles. Replaces LayoutController.
- **Hide owner crown:** hides the crown next to the owner in the member list of servers and group DMs. Replaces LayoutController.
- **Hide wave button on join messages:** hides the "Wave to say hi!" button under join messages. Replaces LayoutController.
- **Hide top bar items:** pick what to hide in the bar above a chat: the members, search, threads, call and menu buttons, the unread count, or the channel's icon, name, status and the text under it. Replaces NoBurnIn.
- **Full timestamps:** a message's whole time is shown, however long it is, instead of being cut off. When it doesn't fit next to the name, it goes on its own line under it. Replaces UncappedTimestamps.
- **No gap above attachments:** a message with only attachments, embeds, stickers or a bot message layout (or only a GIF or image link, or a forwarded one) no longer leaves an empty gap under the author's name; the attachment starts right under it, like newer Discord.
- **Blurred spoilers:** hidden spoiler images show a blurred preview under their SPOILER label, like desktop. It's a tiny copy of the image, so it costs almost nothing.
- **Collapsible settings:** tap a section's header in User Settings (Discord's, Aliucord's or a plugin's) to fold its rows away, and tap again to open them; an arrow at the header's end shows which way it is. Folded sections stay folded.
- **Whole message presses:** pressing a message lights up all of it as one piece (its text, attachments and embeds together), like newer Discord, instead of only the part you touched. Short taps light it up too.

</details>

### CustomRPC
Allows you to set a custom rich presence through plugin settings. Thanks to &lt;@477497542205243392&gt; for helping!

### IRC
IRC Layout.

### PlayEmbeds
Plays video and audio embeds from anywhere (youtube, soundcloud, spotify, fxtwitter, etc.)
Replaces PlayableEmbeds/Fluff.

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

### QuickDownload
Adds a button in media previews (images/videos) and gifs to easily download without having to enter fullscreen.

### CustomTypingIndicator
Allows seeing and setting a custom typing indicator. This feature is beta and nitro-only.

### LargeUploads
Uploads files to https://pomf.lain.la if it exceeds Discord limit.

# Suggestions

### Suggest something for Fixes
Have an idea for [Fixes](#fixes), or something it should fix? Send it here. You don't need an account, and nothing about you is shown with your suggestion unless you add a name. Everyone can see the suggestions below and vote on them, and they're marked done once they're in Fixes. Anyone can reply to a suggestion.

<form class="suggestion-form" id="suggestion-form" data-api="https://aliucord-suggestions.pages.dev" novalidate>
  <p class="suggestion-warning" role="note"><strong>No NSFW content.</strong> Suggestions, replies, screenshots or videos with NSFW content are deleted, and whoever sent them is banned from sending suggestions.</p>
  <label class="suggestion-label" for="suggestion-name">Name <span class="suggestion-optional">(optional)</span></label>
  <input class="suggestion-input" id="suggestion-name" name="name" type="text" maxlength="32" autocomplete="nickname" placeholder="Anonymous">
  <label class="suggestion-label" for="suggestion-text">Your suggestion</label>
  <textarea id="suggestion-text" name="text" rows="5" minlength="5" maxlength="2000" required placeholder="Describe the fix or feature. For something broken, say what happens and what you expected instead."></textarea>
  <div class="suggestion-toolbar">
    <label class="suggestion-button" for="suggestion-images"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>Add screenshots</label>
    <input class="suggestion-file" id="suggestion-images" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple>
    <span class="suggestion-count" id="suggestion-count">0 / 2000</span>
  </div>
  <p class="suggestion-hint">Add as many screenshots and log files (.txt or .log) as you need. Only the developer can open logs.</p>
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
    <button type="button" data-status="done" aria-pressed="false">Done <span class="suggestion-tab-count" data-count="done"></span></button>
    <button type="button" data-status="all" aria-pressed="false">All <span class="suggestion-tab-count" data-count="all"></span></button>
  </div>
  <div class="suggestion-sort" role="group" aria-label="Sort suggestions">
    <span>Sort by</span>
    <button type="button" data-sort="new" aria-pressed="true">Newest</button>
    <button type="button" data-sort="top" aria-pressed="false">Top voted</button>
  </div>
  <div class="suggestion-admin-bar" id="suggestion-admin-bar" hidden>Managing suggestions <button type="button" class="suggestion-link" id="suggestion-logout">Log out</button></div>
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

Note: To make Aliucord the closest possible to new Discord, you can use [DiscordRN Dark](https://discord.com/channels/811255666990907402/824357609778708580/1396601756187885659) or [Discord Midnight theme](https://discord.com/channels/811255666990907402/824357609778708580/1400698799600570398) themes that replicate the color & font (the UI itself is not possible to replicate). You can also use NewIcons plugin and BetterFontScale with 16.5 size.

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
