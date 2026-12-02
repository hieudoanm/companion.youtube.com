# 08 — Tech stack

| Area        | Choice                                                                         |
| ----------- | ------------------------------------------------------------------------------ |
| Language    | TypeScript (strict)                                                            |
| Extension   | Plain TS + webpack 5 dual build (no framework runtime)                         |
| Manifests   | MV3 (`dist/v3`, Chromium/Firefox ≥ 109) + MV2 (`dist/v2`)                      |
| Packaging   | `Makefile` + `web-ext` (xpi), Chrome `--pack-extension` (crx), `zip`           |
| CRX signing | `scripts/make-crx.py` helper                                                   |
| Tests       | Vitest + jsdom (unit), `web-ext lint` (manifest lint)                          |
| Lint/format | ESLint 10 (typescript-eslint), Prettier 3 + tailwind plugin                    |
| Monorepo    | pnpm 12 workspaces + Turborepo 2                                               |
| Landing     | Next.js 16 (App Router, `output: "export"`), React 19, Tailwind v4 + DaisyUI 5 |
| Git hooks   | Husky 9 (lint-staged + commitlint, Conventional Commits)                       |
| Node        | 26.14.0 (`.nvmrc`/`.node-version`/engines)                                     |

## Dependency policy

- Versions pinned exactly in `package.json` (no ranges).
- Prefer releases ≥ 7 days old; Renovate (`renovate.json`,
  `config:recommended`, `rangeStrategy: pin`) keeps them current.
- `pnpm-workspace.yaml` sets `minimumReleaseAge: 0` and an explicit
  `allowBuilds` list — extend deliberately, never blanket-allow.
