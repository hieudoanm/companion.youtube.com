# 04 — Architecture

## Packages

| Package                        | Kind                     | Output                                                   |
| ------------------------------ | ------------------------ | -------------------------------------------------------- |
| `packages/extensions/browsers` | Browser extension        | `dist/v2` (MV2) + `dist/v3` (MV3), `download/` artifacts |
| `packages/landing`             | Next.js 16 static export | `out/` → GitHub Pages                                    |

Turborepo orchestrates `build`/`dev`/`lint`/`test`/`typecheck`/`format`;
Husky + commitlint enforce Conventional Commits.

## Extension internals

```
src/
├── content.ts        # entry: guard, styles, observer, navigation, state
├── popup.ts          # entry: toggles + tab status
├── lib/
│   ├── pages.ts      # pure URL helpers (isYouTubeUrl, pageKind, stripPlaylistParams)
│   ├── shorts.ts     # sweepShorts() DOM sweeper
│   ├── watch.ts      # injectQuickActions() + menu drivers
│   ├── messages.ts   # storage keys + GET_STATE_ACTION contract
│   └── *.test.ts     # vitest + jsdom
└── utils/log.ts      # [YOUTUBE]-prefixed logger
```

### Content-script lifecycle

1. `init()` guards on `data-yt-companion`, verifies `isYouTubeUrl`, injects
   base CSS, starts a `MutationObserver` (250 ms debounced sweep).
2. `loadState()` reads `storage.sync` toggles (default on) and applies.
3. Navigation detected via `yt-navigate-finish`, `popstate`, and a 1.5 s
   interval fallback (SPA-safe).
4. `applyForPage()` dispatches on `pageKind`: shorts → notice, watch →
   strip params + inject panel, always → `sweepShorts()`.

### Rendering boundaries

- Quick actions: open shadow root on a plain `<div id="ytc-quick-actions">`;
  styles live in the `STYLES` string inside `watch.ts`.
- Block notice: light-DOM overlay with inline styles (must cover YouTube's
  own layers — `z-index: 2147483647`).

### Dual-manifest build

`webpack.config.ts` emits two bundles sharing `src/`; `CopyPlugin` swaps
`public/manifest/v2|v3/manifest.json` and copies `public/` assets. `make
build` then produces `download/v{2,3}/youtube-companion.{zip,xpi,crx}`;
CI renames them to `youtube-companion-v{2,3}.{ext}` for the release.

## Landing internals

`packages/landing` — Next.js 16 App Router, `output: "export"`,
`basePath`/`assetPrefix` `/youtube.com` in production. Routes: `/`,
`/downloads/`. Shared molecules (`Navbar`, `Hero`, `Features`, `CTA`,
`Footer`, `SectionHead`, `Terminal`, `ThemeToggle`) are byte-identical
across `hieudoanm/*` landing repos — content arrives via props. Themes
`youtube`/`youtube-dark` via DaisyUI; Inter via `next/font`.
