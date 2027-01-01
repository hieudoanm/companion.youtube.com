# packages/extensions — YouTube Companion browser extension

`@companion.youtube.com/browser` — browser extension for youtube.com that hides
Shorts everywhere and adds watch-page/feed quick actions. TypeScript, MV3
(Chromium)

- V2 (Firefox) from one source, webpack dual build, vitest. See
  `browsers/AGENTS.md` for details.

## Features

- **Hide Shorts** — hides feed items/shelves linking to `/shorts` plus a
  full-page block notice on direct Shorts visits (`features/hide-shorts/`).
- **Watch tools** — quick actions on watch pages and feed cards: playlist-param
  cleanup, "Not interested", "Save to Watch Later" — driven through YouTube's
  own menus, no private APIs (`features/watch-tools/`).

## Layout

- `browsers/typescript/src/content/index.ts` — content script: `storage.sync`
  state, SPA navigation detection, page-kind features
- `browsers/typescript/src/features/floating-widget/` — Shadow DOM in-page
  controls: `hideShorts`/`watchTools` toggles, quick actions, page status
- `browsers/typescript/src/shared/` — `pages.ts` (DOM-free URL helpers),
  `messages.ts` (action constants/types), `logger.ts`
- `browsers/typescript/dist/v2` + `dist/v3` — built bundles; `download/` —
  packaged `youtube-companion-v{2,3}.{zip,xpi,crx}` artifacts

There is **no background script** — content script only, with the floating
widget instead of a toolbar popup; the sole permission is `storage`.

## Commands

Run inside `browsers/` (install from repo root first):

```bash
make build            # typecheck + webpack -> typescript/dist/v2 + dist/v3
make package          # build + zip/xpi/crx into download/v{2,3}/
make web-ext-lint     # web-ext lint both builds
make safari           # macOS: package the Swift/Safari wrapper
```

## Conventions

- Host permissions stay scoped to `youtube.com` / `*.youtube.com` (incl.
  `m.youtube.com`) — do not widen.
- Feature state lives in `chrome.storage.sync` (`hideShorts`, `watchTools`, both
  default on); re-applies on `storage.onChanged`.
- YouTube is an SPA — navigation via `yt-navigate-finish`, `popstart`/
  `popstate`, plus a 1.5s `location` poll fallback; DOM sweeps are debounced
  (250ms) `MutationObserver`s.
- Injected UI renders inside a shadow root (`ytc-quick-actions`); styling stays
  in the `STYLES` string — never rely on page CSS.
- Hidden elements are tagged `data-ytc-hidden` so sweeps are idempotent.
- Artifact names `youtube-companion-v{2,3}.{zip,xpi,crx}` are a contract shared
  with the Makefile, `scripts/install*.sh`, and the landing downloads page.
