## YouTube Companion — latest build

A free, open-source browser extension that cleans up youtube.com:

- **Hide Shorts** — Shorts shelves, rail items, and guide entries are removed
  on every page; `/shorts/` links show a block notice instead.
- **Quick actions** — `?list=`/`?index=` playlist params are stripped from
  watch URLs; a _Quick actions_ section appears under the player on watch
  pages and as a per-video list on the feed, with **Not interested** and
  **Save to Watch Later** shortcuts that drive YouTube's own menus.

No account, no telemetry, no data leaving your browser.

### Downloads

| Browser                | Assets                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chromium (MV3)         | [youtube-companion-v3.crx](https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v3.crx) · [youtube-companion-v3.zip](https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v3.zip) · [youtube-companion-v3.xpi](https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v3.xpi) |
| Firefox / legacy (MV2) | [youtube-companion-v2.xpi](https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v2.xpi) · [youtube-companion-v2.zip](https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v2.zip)                                                                                                                                    |

Or install from the command line:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.youtube.com/master/scripts/install.sh | bash
# flags: --chrome (default) | --firefox | --legacy | --all
```

### Install

- **Chrome/Edge/Brave** — drag `youtube-companion-v3.crx` onto `chrome://extensions`,
  or unzip `youtube-companion-v3.zip` and _Load unpacked_.
- **Firefox** — open `about:debugging` → _This Firefox_ → _Load Temporary
  Add-on_ → pick `youtube-companion-v2.xpi`.

### Links

- [Landing site & docs](https://hieudoanm.github.io/companion.youtube.com/)
- [Source](https://github.com/hieudoanm/companion.youtube.com/tree/master/packages/extensions/browsers)
- [Contributing](https://github.com/hieudoanm/companion.youtube.com/blob/master/CONTRIBUTING.md)
