# Architecture — youtube.com tools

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
