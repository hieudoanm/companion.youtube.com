# AGENTS.md — packages/extensions/browsers

YouTube Companion browser extension. TypeScript, Manifest V3 (Chromium) + V2
(Firefox) from one source, webpack dual build, vitest.

## Structure

- `src/content/index.ts` — content script: loads `storage.sync` state,
  detects YouTube SPA navigations, applies page-kind features, mounts the
  floating widget
- `src/features/floating-widget/` — Shadow DOM quick-action/control widget
  (back-to-top/refresh, `hideShorts`/`watchTools` toggles, page status)
  - tests; there is no toolbar popup because the widget exposes the
    controls in-page
- `src/shared/pages.ts` — pure URL helpers (`isYouTubeUrl`, `pageKind`,
  `stripPlaylistParams`); DOM-free and unit-testable
- `src/shared/messages.ts` — `GET_STATE_ACTION`, `HIDE_SHORTS_KEY`,
  `WATCH_TOOLS_KEY`, `CompanionState` — shared by content script and widget
- `src/shared/logger.ts` — `createLogger(prefix)`; debug logs stripped in
  production builds
- `src/features/hide-shorts/shorts.ts` — `sweepShorts()`: hides feed
  items/shelves linking to `/shorts`, plus the full-page block notice on
  direct Shorts visits
- `src/features/watch-tools/watch.ts` — `injectQuickActions()` shadow-DOM
  section under the watch-page player and `injectFeedQuickActions()`
  per-video list on the feed; `triggerNotInterested` /
  `triggerSaveToWatchLater` (watch page) and `triggerCardNotInterested` /
  `triggerCardSaveToWatchLater` (feed cards) drive YouTube's own menus
- `dist/v2` + `dist/v3` — built extension bundles (webpack)
- `download/` — packaged `youtube-companion-v{2,3}.{zip,xpi,crx}` artifacts

There is **no background script** — the extension is content script only;
the sole permission is `storage`.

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

- Content script and manifests are scoped to `youtube.com` / `*.youtube.com`
  (incl. `m.youtube.com`) — do not widen host permissions.
- Feature state lives in `chrome.storage.sync` under `hideShorts` and
  `watchTools` (both default **on**); the content script re-applies on
  `storage.onChanged`.
- YouTube is an SPA — navigation is detected via `yt-navigate-finish`,
  `popstart`/`popstate`, and a 1.5s `location` poll fallback. DOM changes are
  handled by a debounced (250ms) `MutationObserver` sweep.
- Injected UI renders inside a shadow root (`ytc-quick-actions`); keep all
  widget styling in the `STYLES` string — never rely on page CSS.
- `features/watch-tools/watch.ts` actions reuse YouTube's own UI ("More actions" → "Not
  interested", "Save" → "Watch later"; card ⋯ menu on the feed) — do not
  call private APIs; degrade to `false` + a status message when controls
  are absent.
- `shared/pages.ts` stays DOM-free; `features/*/shorts.ts`/`watch.ts` take an
  injectable `Document`/`ParentNode` so tests can drive them with jsdom.
- Message actions live in `shared/messages.ts` — never string-literal actions.
- Hidden Shorts elements are tagged with `data-ytc-hidden` so sweeps are
  idempotent.

## Validation

`pnpm lint:check`, `pnpm typecheck`, and `pnpm test` clean before committing;
`pnpm build` runs prettier --write via prebuild.
