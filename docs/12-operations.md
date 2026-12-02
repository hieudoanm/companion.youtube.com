# 12 — Operations

## Monitoring

None — the extension is fully local. Debugging happens in the browser:
content-script console logs are prefixed `[YOUTUBE]` (`Content:`, `Shorts:`,
`Watch:` channels).

## Security

- Host permissions: `youtube.com`, `*.youtube.com`, `m.youtube.com` only.
- Permissions: `storage` (MV3) — no `tabs`, no `alarms`, no network APIs.
- No credentials, tokens, or watch history are read or transmitted.
- Quick actions reuse YouTube's own UI handlers — the extension cannot
  submit feedback YouTube wouldn't accept from a click.

## Failure modes & rollback

| Symptom                   | Likely cause                     | Fix                                                   |
| ------------------------- | -------------------------------- | ----------------------------------------------------- |
| Shorts reappear           | YouTube renamed an item renderer | Add selector to `ITEM_SELECTOR` in `lib/shorts.ts`    |
| `/shorts/` page loads     | `pageKind` missed a path variant | Extend `pageKind` in `lib/pages.ts`                   |
| Quick actions missing     | Watch DOM reshuffled             | Update `findInsertAnchor` fallbacks in `lib/watch.ts` |
| Menu item not found       | YouTube renamed menu labels      | Loosen `MENU_ITEM_SELECTOR`/label match               |
| Extension breaks entirely | Manifest/host mismatch           | Re-check `public/manifest/*` host patterns            |

Rollback: users disable toggles in the popup (instant, per-feature) or
remove the extension; releases are rolling `latest` — CI rebuilds on every
`master` push.

## Housekeeping

- `download/`, `dist/`, `out/`, `.next/` are gitignored build output.
- `assets/**/png` are generated from SVGs — never hand-edit; run
  `assets/svg-to-png.sh` then `assets/sync-assets.sh`.
