# @companion.youtube.com/browser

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
- Floating in-page widget with per-feature toggles (`storage.sync`) and
  active-page status — there is no toolbar popup.
- Manifest V3 (Chromium) + V2 (Firefox) built from one source.
- No tracking, no external requests — DOM-only, same-origin.

## Development

```bash
pnpm install
make build          # webpack → typescript/dist/v2 + dist/v3
make package        # + zip/xpi/crx → download/v{2,3}/
make web-ext-lint   # web-ext lint both builds
make safari         # macOS: package the Swift/Safari wrapper
```

TypeScript package commands inside `typescript/`: `pnpm typecheck`,
`pnpm test` (vitest, jsdom), `pnpm lint:check`.

Load `typescript/dist/v3` unpacked via `chrome://extensions`, or install the
packaged `.zip` / `.xpi` / `.crx` from `download/`.
