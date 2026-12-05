# 11 — Deployment

## CI (`.github/workflows/ci.yaml`)

| Job               | Trigger             | Does                                                      |
| ----------------- | ------------------- | --------------------------------------------------------- |
| extension-quality | push/PR to `master` | typecheck, `lint:check`, `format:check`, `test`           |
| extension-build   | after quality       | webpack build + `make build` → staged artifacts           |
| release           | push to `master`    | force-updates rolling `latest` release (RELEASE.md notes) |
| landing-build     | push/PR to `master` | landing typecheck/lint/test/`next build` → Pages artifact |
| landing-deploy    | push to `master`    | `actions/deploy-pages`                                    |

## Release artifact contract

Makefile emits `download/v{2,3}/youtube-companion.{zip,xpi,crx}`; CI renames
to `youtube-companion-v{2,3}.{ext}`. Consumed by:

- `scripts/install.sh` (release downloads)
- `scripts/install-local.sh` (local `download/` paths)
- `packages/landing` `/downloads` page
- `RELEASE.md` download links

## GitHub Pages

`packages/landing` builds with `basePath`/`assetPrefix` `/companion.youtube.com`;
`next.config.ts` keeps `output: "export"`. Site:
`https://hieudoanm.github.io/companion.youtube.com/`.

## Install scripts

- `install.sh` — downloads `latest` release assets (`--chrome` default,
  `--firefox`, `--legacy`, `--all`).
- `install-local.sh` — `pnpm install` + `make package` from the checkout,
  then installs the same targets.
