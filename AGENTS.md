# AGENTS.md — companion.youtube.com

Browser extension for YouTube — hides Shorts everywhere and adds quick actions
on watch pages and the feed (playlist-param cleanup, Not interested, Save to
Watch Later).

## Structure

```text
companion.youtube.com/
├── packages/
│   ├── extensions/
│   │   └── browsers/  # Browser extension (MV2 + MV3) — Shorts blocker + watch tools
│   └── landing/       # Next.js static-export site → GitHub Pages
├── assets/            # branding SVGs + generated PNGs + demo media
├── scripts/           # install.sh / install-local.sh for the extension
└── .github/workflows/ # CI: extension quality/build, release, landing deploy
```

## Commands

```bash
pnpm install
pnpm --filter @companion.youtube.com/browser build    # extension → dist/v2 + dist/v3
pnpm --filter @companion.youtube.com/browser package  # also produces download/*.zip + *.xpi + *.crx
```

## Conventions

- pnpm 12 + Node 26, Turborepo; Husky + commitlint (Conventional Commits).
- Extension host permissions stay scoped to `youtube.com` / `*.youtube.com`.
- Release asset names `youtube-companion-v{2,3}.{zip,xpi,crx}` are a contract
  shared by the extension Makefile, `scripts/install*.sh`, and the landing
  downloads page.
- Per-package conventions live in each package's `AGENTS.md`.

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
