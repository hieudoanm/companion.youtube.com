# youtube.com tools

Browser extension for [youtube.com](https://youtube.com) that shows your YouTube
plan usage (5-hour session and weekly windows) in a floating widget.

## Repository layout

```text
youtube.com/
└── packages/
    └── extensions/
        └── browsers/  # Browser extension (MV2 + MV3) — usage widget on youtube.com
```

## Getting started

```bash
pnpm install
pnpm --filter @youtube/browser build    # extension → dist/v2 + dist/v3
pnpm --filter @youtube/browser package  # also produces download/*.zip + *.xpi + *.crx
```

Load `packages/extensions/browsers/dist/v3` via `chrome://extensions` →
Load unpacked, then open youtube.com — the usage widget appears top-right.

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Per-package conventions live in each package's `AGENTS.md`.
