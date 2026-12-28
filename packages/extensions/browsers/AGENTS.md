# AGENTS.md — packages/extensions/browsers

YouTube Companion browser extension. TypeScript, Manifest V3 (Chromium) + V2
(Firefox) from one source, webpack dual build, vitest.

## Structure

- `typescript/src/content/index.ts` — content script: loads `storage.sync` state,
  detects YouTube SPA navigations, applies page-kind features, mounts the
  floating widget
- `typescript/src/features/floating-widget/` — Shadow DOM quick-action/control widget
  (back-to-top/refresh, `hideShorts`/`watchTools` toggles, page status)
  - tests; there is no toolbar popup because the widget exposes the
    controls in-page
- `typescript/src/shared/pages.ts` — pure URL helpers (`isYouTubeUrl`, `pageKind`,
  `stripPlaylistParams`); DOM-free and unit-testable
- `typescript/src/shared/messages.ts` — `GET_STATE_ACTION`, `HIDE_SHORTS_KEY`,
  `WATCH_TOOLS_KEY`, `CompanionState` — shared by content script and widget
- `typescript/src/shared/logger.ts` — `createLogger(prefix)`; debug logs stripped in
  production builds
- `typescript/src/features/hide-shorts/shorts.ts` — `sweepShorts()`: hides feed
  items/shelves linking to `/shorts`, plus the full-page block notice on
  direct Shorts visits
- `typescript/src/features/watch-tools/watch.ts` — `injectQuickActions()` shadow-DOM
  section under the watch-page player and `injectFeedQuickActions()`
  per-video list on the feed; `triggerNotInterested` /
  `triggerSaveToWatchLater` (watch page) and `triggerCardNotInterested` /
  `triggerCardSaveToWatchLater` (feed cards) drive YouTube's own menus
- `typescript/dist/v2` + `typescript/dist/v3` — built extension bundles (webpack)
- `download/` — packaged `youtube-companion-v{2,3}.{zip,xpi,crx}` artifacts

There is **no background script** — the extension is content script only;
the sole permission is `storage`.

## Commands

Run from `packages/extensions/browsers` (the root Makefile delegates into
`typescript/` and `swift/`):

```bash
make build            # typecheck + webpack -> typescript/dist/v2 + dist/v3
make package          # build + zip/xpi/crx into download/v{2,3}/
make safari           # sync swift/Resources and build the Safari app archive
make web-ext-lint     # web-ext lint both builds
```

Inside `typescript/` the same targets exist plus `make typecheck`,
`make test-coverage`, `make lint-check`, `make format-check` (all `pnpm exec`
delegates); `pnpm typecheck`/`pnpm test`/`pnpm lint:check` also work there.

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
- `typescript/src/features/watch-tools/watch.ts` actions reuse YouTube's own UI ("More actions" → "Not
  interested", "Save" → "Watch later"; card ⋯ menu on the feed) — do not
  call private APIs; degrade to `false` + a status message when controls
  are absent.
- `typescript/src/shared/pages.ts` stays DOM-free; `typescript/src/features/*/shorts.ts`/`watch.ts` take an
  injectable `Document`/`ParentNode` so tests can drive them with jsdom.
- Message actions live in `typescript/src/shared/messages.ts` — never string-literal actions.
- Hidden Shorts elements are tagged with `data-ytc-hidden` so sweeps are
  idempotent.

## Validation

`make lint-check`, `make typecheck`, and `make test` clean before committing;
`make package` must compile both variants and package zip/xpi/crx artifacts.
