# 10 — Implementation plan

## Phase 1 — Shorts hiding ✅

- `lib/pages.ts` URL helpers, `lib/shorts.ts` sweeper, content-script wiring,
  block notice, popup toggle.

## Phase 2 — Watch-page tools ✅

- `stripPlaylistParams` + `injectQuickActions` shadow-DOM panel,
  `triggerNotInterested` / `triggerSaveToWatchLater` menu drivers.

## Phase 3 — Scaffolding ✅

- Root configs (turbo, pnpm workspace, prettier, commitlint, renovate),
  Husky hooks, `.github` workflows + templates, `assets/` branding pipeline,
  `scripts/install*.sh`, `packages/landing` static site, `docs/` spec.

## Phase 4 — Release automation ✅

- CI: extension quality → build → `latest` GitHub release; landing build →
  Pages deploy on `master`.

## Known limitations / future work

- Selector drift: YouTube renames custom elements and menu labels
  periodically — `ITEM_SELECTOR`, `MENU_ITEM_SELECTOR`, and
  `ACTION_BUTTON_SELECTOR` are the maintenance points.
- Shorts inside iframe embeds are out of scope (content script does not
  run there).
- "Not interested" submits YouTube's standard feedback; there is no undo.
