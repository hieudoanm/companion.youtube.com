# 09 — Testing strategy

## Layers

| Layer         | Tool                          | Scope                                                      |
| ------------- | ----------------------------- | ---------------------------------------------------------- |
| Unit          | Vitest + jsdom                | `src/lib/*` — pure URL helpers, DOM sweepers, menu drivers |
| Manifest lint | `web-ext lint`                | `dist/v2` + `dist/v3` via `make lint`                      |
| Build         | webpack + `make build`        | Both bundles must compile and package                      |
| Landing       | Vitest (jsdom) + `next build` | sitemap/downloads tests + static export                    |
| CI            | `.github/workflows/ci.yaml`   | quality → build → release + landing deploy                 |

## Conventions

- `lib/` modules take injectable `doc`/`root` parameters so tests run
  against synthetic DOM — never require real YouTube markup.
- `sweepShorts` tests assert `data-ytc-hidden` + `display:none`, idempotency,
  and that only the innermost item hides (never ancestor shelves).
- `stripPlaylistParams` tests cover param preservation (`v`, `t`, `feature`,
  `pp`) and the no-`list` null case.
- Menu-driver tests stub `ytd-menu-popup-renderer` appearing after the
  trigger click; timeouts resolve `false`, never throw.
- Keep coverage on all lib modules; CI runs `pnpm test` per package.
