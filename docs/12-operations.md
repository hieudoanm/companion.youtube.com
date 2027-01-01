# 12 — Operations

## Monitoring

None — the extension is fully local. Debugging happens in the browser:
content-script console logs are prefixed `[YOUTUBE]` (`Content:`, `Shorts:`,
`Watch:` channels).

## Security

- Host permissions: `youtube.com`, `*.youtube.com`, `m.youtube.com` only.
- Permissions: `storage` (MV3) — no `tabs`, no `alarms`, no network APIs.
- No credentials, tokens, or watch history are read or transmitted.
- Quick actions reuse YouTube's own UI handlers — the extension cannot submit
  feedback YouTube wouldn't accept from a click.

## Failure modes & rollback

| Symptom                   | Likely cause                     | Fix                                                   |
| ------------------------- | -------------------------------- | ----------------------------------------------------- |
| Shorts reappear           | YouTube renamed an item renderer | Add selector to `ITEM_SELECTOR` in `lib/shorts.ts`    |
| `/shorts/` page loads     | `pageKind` missed a path variant | Extend `pageKind` in `lib/pages.ts`                   |
| Quick actions missing     | Watch DOM reshuffled             | Update `findInsertAnchor` fallbacks in `lib/watch.ts` |
| Menu item not found       | YouTube renamed menu labels      | Loosen `MENU_ITEM_SELECTOR`/label match               |
| Extension breaks entirely | Manifest/host mismatch           | Re-check `public/manifest/*` host patterns            |

Rollback: users disable toggles in the popup (instant, per-feature) or remove
the extension; releases are rolling `latest` — CI rebuilds on every `master`
push.

## Housekeeping

- `download/`, `dist/`, `out/`, `.next/` are gitignored build output.
- `assets/**/png` are generated from SVGs — never hand-edit; run
  `assets/svg-to-png.sh` then `assets/sync-assets.sh`.

---

## Build & package

```bash
pnpm install
pnpm --filter @companion.youtube.com/browser build     # dist/v2 + dist/v3
pnpm --filter @companion.youtube.com/browser package   # + download/*.zip|*.xpi|*.crx
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

## Release artifact contract

`youtube-companion-v{2,3}.{zip,xpi,crx}` — referenced by the Makefile,
`scripts/install*.sh`, the CI staging step, and the `packages/landing` downloads
page. Rename all of them together or installs break.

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
- Shorts still visible → check the item isn't inside a renderer missing from
  `ITEM_SELECTOR` in `lib/shorts.ts`.
- SPA navigation missed → `yt-navigate-finish` may not fire on consent or embed
  flows; the 1.5 s poll is the fallback.

## Security

- Host permissions limited to `youtube.com` / `*.youtube.com` / `m.youtube.com`.
- No network requests beyond the extension's own assets; no storage of watch
  history or personal data (only two boolean toggles in `storage.sync`).
