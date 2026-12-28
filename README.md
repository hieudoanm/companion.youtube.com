# YouTube Companion

[![CI](https://github.com/hieudoanm/companion.youtube.com/actions/workflows/ci.yaml/badge.svg)](https://github.com/hieudoanm/companion.youtube.com/actions/workflows/ci.yaml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Browser extension for [youtube.com](https://youtube.com) — **YouTube Companion**
hides Shorts everywhere and adds quick actions on watch pages and the feed.

## Screenshots

![YouTube Companion in action — scrolling search results without Shorts, the Shorts block notice, and Quick actions on the watch page](assets/demo/youtube-companion-demo.gif)

|                                                                                     |                                                                                            |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![Shorts deep-links are replaced by a block notice](assets/demo/shorts-blocked.png) | ![Quick actions injected under the watch-page player](assets/demo/watch-quick-actions.png) |

![Installation and behavior — Shorts hidden, quick actions injected](assets/demo/png/terminal.png)

|                                                      |                                                             |
| ---------------------------------------------------- | ----------------------------------------------------------- |
| ![Landing](packages/landing/screenshots/00-home.png) | ![Downloads](packages/landing/screenshots/01-downloads.png) |

## What it does

- **Hide Shorts** — removes Shorts shelves, rail items, and guide entries on
  every YouTube page; opening a `/shorts/` link shows a block notice instead.
- **Quick actions** — strips `?list=`/`?index=` playlist params from watch URLs
  and injects a _Quick actions_ section: under the player on watch pages, and as
  a per-video list on the feed — **Not interested** (drives YouTube's own
  feedback menu) and **Save to Watch Later**.
- Everything runs locally in the content script — no accounts, no telemetry, no
  data leaving the browser.

## Repository layout

```text
youtube.com/
├── packages/
│   ├── extensions/
│   │   └── browsers/  # Browser extension (MV2 + MV3) — content script + widget
│   └── landing/       # Next.js static site — home, /downloads → GitHub Pages
├── assets/            # branding SVGs + generated PNGs + demo media
├── docs/              # product spec (numbered chapters)
└── scripts/           # install.sh / install-local.sh for the extension
```

## Getting started

```bash
pnpm install
pnpm --filter @youtube/browser build    # extension → dist/v2 + dist/v3
pnpm --filter @youtube/browser package  # also produces download/*.zip + *.xpi + *.crx
pnpm --filter @youtube/landing dev      # landing site on :3000
```

Load `packages/extensions/browsers/typescript/dist/v3` via `chrome://extensions`
→ Load unpacked, then open youtube.com — Shorts shelves disappear, watch pages
get the Quick actions row, and the feed gets a per-video list.

## Install scripts

```bash
./scripts/install.sh [--chrome|--firefox|--legacy|--all] [DEST]        # release artifacts
./scripts/install-local.sh [--chrome|--firefox|--legacy|--all] [DEST]  # build from this checkout
```

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Per-package conventions live in each package's `AGENTS.md`.

## License

[MIT](LICENSE)
