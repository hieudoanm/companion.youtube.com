## YouTube Companion Widget — latest build

A free, open-source browser extension that shows your YouTube plan usage —
the 5-hour session window and the weekly allowance — in a floating widget
on youtube.com, fetched live from the same-origin usage API. No account, no
telemetry, no data leaving your browser.

### Downloads

| Browser | Assets |
| --- | --- |
| Chromium (MV3) | [youtube-companion-v3.crx](https://github.com/hieudoanm/youtube.com/releases/latest/download/youtube-companion-v3.crx) · [youtube-companion-v3.zip](https://github.com/hieudoanm/youtube.com/releases/latest/download/youtube-companion-v3.zip) · [youtube-companion-v3.xpi](https://github.com/hieudoanm/youtube.com/releases/latest/download/youtube-companion-v3.xpi) |
| Firefox / legacy (MV2) | [youtube-companion-v2.xpi](https://github.com/hieudoanm/youtube.com/releases/latest/download/youtube-companion-v2.xpi) · [youtube-companion-v2.zip](https://github.com/hieudoanm/youtube.com/releases/latest/download/youtube-companion-v2.zip) |

Or install from the command line:

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/youtube.com/master/scripts/install.sh | bash
# flags: --chrome (default) | --firefox | --legacy | --all
```

### Install

- **Chrome/Edge/Brave** — drag `youtube-companion-v3.crx` onto `chrome://extensions`,
  or unzip `youtube-companion-v3.zip` and *Load unpacked*.
- **Firefox** — open `about:debugging` → *This Firefox* → *Load Temporary
  Add-on* → pick `youtube-companion-v2.xpi`.

### Links

- [Landing site & docs](https://hieudoanm.github.io/youtube.com/)
- [Source](https://github.com/hieudoanm/youtube.com/tree/master/packages/extensions/browsers)
- [Contributing](https://github.com/hieudoanm/youtube.com/blob/master/CONTRIBUTING.md)
