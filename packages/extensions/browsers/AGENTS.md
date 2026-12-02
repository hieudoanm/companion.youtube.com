# AGENTS.md — packages/extensions/browsers

YouTube Companion browser extension. TypeScript, Manifest V3 (Chromium) + V2
(Firefox) from one source, webpack dual build, vitest.

## Structure

- `src/content.ts` — content script: navigation detection (`yt-navigate-finish`,
  `popstate`, 1.5 s fallback poll for SPA navigations), feature toggles,
  Shorts block notice.
- `src/popup.ts` — popup UI: feature toggles + active-tab status.
- `src/lib/` — DOM-free testable modules:
  - `pages.ts` — URL helpers (`isYouTubeUrl`, `pageKind`,
    `stripPlaylistParams`)
  - `shorts.ts` — `sweepShorts()` hides feed items/shelves linking to
    `/shorts/` (idempotent via `data-ytc-hidden`)
  - `watch.ts` — `injectQuickActions()` shadow-DOM section +
    `triggerNotInterested`/`triggerSaveToWatchLater` driving YouTube's own
    menus
  - `messages.ts` — storage keys + message action constants
- `dist/v2` + `dist/v3` — built extension bundles (webpack)
- `download/` — packaged `youtube-companion-v{2,3}.{zip,xpi,crx}` artifacts

## Commands

```bash
pnpm install          # workspace install from repo root
pnpm typecheck        # tsc --noEmit
pnpm lint:check       # eslint (lint mutates with --fix)
pnpm test             # vitest, jsdom
pnpm build            # webpack -> dist/v2 + dist/v3, then `make build`
make lint             # web-ext lint both builds
make zip|xpi|crx      # package artifacts into download/
```

## Conventions

- Content script + manifests are scoped to `youtube.com` / `*.youtube.com` /
  `m.youtube.com` only — do not widen host permissions.
- Keep `lib/` modules DOM-pure where possible (injectable `doc`/`root`
  parameters) so they stay unit-testable under jsdom; YouTube's real DOM is
  never required in tests.
- Quick actions render inside a shadow root — never rely on page CSS, and
  keep all widget styling in the `STYLES` string in `watch.ts`.
- "Not interested" / "Watch later" must go through YouTube's own UI
  (`ytd-menu-popup-renderer` items) — do not call internal APIs or fabricate
  feedback.
- Message actions and storage keys live in `lib/messages.ts` — content
  script and popup both import the constants; never string-literal actions.
- Feature toggles are `storage.sync` keys `hideShorts` / `watchTools`
  (default on); the content script re-applies on `storage.onChanged`.
- YouTube is an SPA: navigation is detected via `yt-navigate-finish` +
  `popstate` + a 1.5 s poll fallback; DOM sweeps are debounced 250 ms via
  `MutationObserver`.

## Validation

`pnpm lint:check`, `pnpm typecheck`, and `pnpm test` clean before committing;
`pnpm build` runs prettier --write via prebuild.
