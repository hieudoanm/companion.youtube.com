# 02 — Features

## Hide Shorts

- `sweepShorts()` finds anchors matching `/shorts` hrefs (relative and
  absolute across `youtube.com`, `www.`, `m.`), resolves the nearest item
  renderer (`ytd-rich-item-renderer`, `ytd-grid-video-renderer`,
  `ytd-reel-item-renderer`, `ytd-playlist-video-renderer`,
  `ytd-compact-video-renderer`, `ytd-video-renderer`, guide/chip entries),
  and hides it with `display:none !important` + `data-ytc-hidden`.
- `ytd-reel-shelf-renderer` is hidden unconditionally — its contents are
  Shorts by definition.
- `closest()` semantics guarantee only the innermost item is hidden; a
  Shorts link inside a mixed shelf never blanks the whole shelf.
- Runs on every page kind, debounced 250 ms after DOM mutations.

## Shorts block notice

- Direct `/shorts` or `/shorts/*` visits (with Hide Shorts on) render a
  fixed overlay: "Shorts are blocked" + a "Back to YouTube" button routing
  to `youtube.com`. The overlay is removed when the feature is toggled off
  or the user navigates away.

## Watch-page tools

- On `/watch`, `stripPlaylistParams()` removes `list` and `index` via
  `history.replaceState` — preserving `v`, `t`, `feature`, `pp`, etc., and
  avoiding a reload.
- `injectQuickActions()` inserts a shadow-DOM section before `#below`
  (fallbacks: after `#player`, before `ytd-watch-metadata`, append to
  `ytd-watch-flexy`). It re-injects if YouTube re-renders the watch page.

## Quick actions

- **Not interested** — clicks the watch page's "More actions" button (or the
  feed card's ⋯ "Action menu"), waits for `ytd-menu-popup-renderer`, clicks
  the item whose label contains "not interested".
- **Save to Watch Later** — clicks the "Save" button then "Watch later" on
  watch pages; on feed cards it opens the ⋯ menu and clicks a direct
  "Watch later" item or goes through "Save to playlist" → "Watch later".
- Buttons disable while working; a status line reports success or a
  fallback hint pointing at the native ••• menu.

## Feed quick actions

- On `/`, `/feed`, and `/feed/*`, `injectFeedQuickActions()` inserts the
  same shadow-DOM section above the first `ytd-rich-item-renderer` (fallback:
  prepended into `ytd-browse #contents`). Up to 10 visible videos are listed,
  each with its own Not interested / Save buttons scoped to that card's ⋯
  menu; rows re-sync via the panel's `refresh()` as the feed lazy-loads.

## Popup

- Two checkboxes (`hideShorts`, `watchTools`) write `storage.sync`.
- Shows which page kind the active tab is on, or prompts to open
  youtube.com.
