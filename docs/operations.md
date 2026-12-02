# Operations — youtube.com tools

## Build & package

```bash
pnpm install
pnpm --filter @youtube/browser build     # dist/v2 + dist/v3
pnpm --filter @youtube/browser package   # + download/*.zip|*.xpi|*.crx
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

## Release artifact contract

`youtube-companion-v{2,3}.{zip,xpi,crx}` — referenced by the Makefile,
`scripts/install*.sh`, the CI staging step, and the `packages/landing`
downloads page. Rename all of them together or installs break.

## Install

```bash
./scripts/install.sh [--chrome|--firefox|--legacy|--all] [DEST]        # release artifacts
./scripts/install-local.sh [--chrome|--firefox|--legacy|--all] [DEST]  # build from this checkout
```

## Debugging

- All logs are prefixed `[YOUTUBE]` in the content-script console.
- Quick actions missing → check `findInsertAnchor` targets still exist
  (`ytd-watch-flexy #below`, `#player`, `ytd-watch-metadata`); YouTube
  reshuffles these often.
- "Not interested" failing → the `ytd-menu-popup-renderer` item labels are
  matched by normalized text; A/B tests may rename them.
- Shorts still visible → check the item isn't inside a renderer missing
  from `ITEM_SELECTOR` in `lib/shorts.ts`.
- SPA navigation missed → `yt-navigate-finish` may not fire on consent or
  embed flows; the 1.5 s poll is the fallback.

## Security

- Host permissions limited to `youtube.com` / `*.youtube.com` /
  `m.youtube.com`.
- No network requests beyond the extension's own assets; no storage of
  watch history or personal data (only two boolean toggles in
  `storage.sync`).
