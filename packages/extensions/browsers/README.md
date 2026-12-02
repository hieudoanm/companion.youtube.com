# @youtube/browser

YouTube Companion browser extension — hides Shorts everywhere on youtube.com
and adds quick actions on watch pages and the feed (playlist-param cleanup,
Not interested, Save to Watch Later).

## Features

- **Hide Shorts** — sweeps feed items, shelves, and guide entries that link
  to `/shorts/`; direct Shorts visits show a block notice with a way back.
- **Playlist cleanup** — `?list=`/`?index=` params are stripped from watch
  URLs via `history.replaceState` (no reload, back button preserved).
- **Quick actions** — a shadow-DOM section injected under the watch-page
  player and as a per-video list on the feed: _Not interested_ drives
  YouTube's own "More actions"/⋯ menu, and _Save to Watch Later_ drives the
  Save menu (or the card menu's Save to playlist → Watch later path).
- Popup with per-feature toggles (`storage.sync`) and active-page status.
- Manifest V3 (Chromium) + V2 (Firefox) built from one source.
- No tracking, no external requests — DOM-only, same-origin.

## Development

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build          # → dist/v2 + dist/v3, then packages artifacts
make lint           # web-ext lint both builds
make zip xpi crx    # → download/ artifacts
```

Load `dist/v3` unpacked via `chrome://extensions`, or install the packaged
`.zip` / `.xpi` / `.crx` from `download/`.
