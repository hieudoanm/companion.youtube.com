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
`basePath`/`assetPrefix` `/companion.youtube.com` in production. Routes: `/`,
`/downloads/`. Shared molecules (`Navbar`, `Hero`, `Features`, `CTA`,
`Footer`, `SectionHead`, `Terminal`, `ThemeToggle`) are byte-identical
across `hieudoanm/*` landing repos — content arrives via props. Themes
`youtube`/`youtube-dark` via DaisyUI; Inter via `next/font`.

---

## Components

| File/dir                                         | Responsibility                                                                                             |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `src/lib/pages.ts`                               | URL helpers: `isYouTubeUrl`, `pageKind`, `stripPlaylistParams`                                             |
| `src/lib/shorts.ts`                              | `sweepShorts()` — hides feed items/shelves linking to `/shorts/`                                           |
| `src/lib/watch.ts`                               | `injectQuickActions()` shadow-DOM panel + menu drivers (`triggerNotInterested`, `triggerSaveToWatchLater`) |
| `src/lib/messages.ts`                            | Storage keys (`hideShorts`, `watchTools`) + message contract                                               |
| `src/content.ts`                                 | Injection, SPA navigation detection, feature toggles, Shorts block notice                                  |
| `src/popup.ts` + `public/popup.html`/`popup.css` | Toolbar popup UI                                                                                           |
| `src/utils/log.ts`                               | `[YOUTUBE]`-prefixed logger                                                                                |
| `webpack.config.ts`                              | Dual build → `dist/v2` (MV2) + `dist/v3` (MV3)                                                             |

## Data flow

```
youtube.com page (SPA)
  → content.ts init (guard attr, style injection)
  → chrome.storage.sync → feature state { hideShorts, watchTools }
  → navigation: yt-navigate-finish / popstate / 1.5s poll → applyForPage()
      ├─ /shorts/*         → block notice overlay (when hideShorts on)
      ├─ /watch            → stripPlaylistParams() via history.replaceState
      │                     + injectQuickActions() under #below / #player
      └─ everything        → sweepShorts() (debounced 250ms MutationObserver)
  → popup ↔ content: GET_STATE_ACTION message → CompanionState
```

## Key decisions

- **Drive YouTube's UI, don't fake it.** "Not interested" clicks through the
  real `ytd-menu-popup-renderer` items; "Save to Watch Later" clicks Save →
  Watch later. No internal API calls, no fabricated feedback.
- **Shadow DOM for injected UI.** The quick-actions panel lives in an open
  shadow root so YouTube's CSS cannot leak in or out.
- **Idempotent sweeps.** Hidden elements carry `data-ytc-hidden`; repeated
  `sweepShorts()` calls are cheap no-ops.
- **`history.replaceState`, not navigation.** Playlist params are stripped
  without a reload, preserving player state and back-button history.
- **Dual manifest from one source.** `public/manifest/v2` + `v3` are copied
  per build; only permission/host declaration style differs.
