---
title: Features
order: 10
---

# Features

## Hide Shorts

A sweep pass removes Shorts everywhere they appear:

- **Feed items and shelves** — grid tiles and carousel entries linking to
  `/shorts/` are removed from the DOM.
- **Guide entries** — the Shorts entry in the left navigation is hidden.
- **Direct visits** — opening a `/shorts/` URL shows a block notice with a way
  back to regular YouTube instead of the video.

## Playlist cleanup

Watch-page URLs accumulate `?list=…&index=…` params as you navigate playlists.
The extension strips them via `history.replaceState` — **no reload**, and the
Back button still walks your real history. Your queue and up-next rail are
unaffected; only the address bar gets clean.

## Quick actions

A shadow-DOM section injected **under the watch-page player** offers:

- **Not interested** — drives YouTube's own "More actions" (⋯) menu, so
  recommendations learn exactly as if you'd clicked it yourself.
- **Save to Watch Later** — drives the Save menu, or the card menu's _Save to
  playlist → Watch later_ path on the feed.

On the **home feed**, the same actions appear as a per-video list next to each
card.

## Popup

The toolbar popup shows per-feature toggles and the active-page status — each
feature can be switched independently, and everything is stored in
`storage.sync` so settings sync across browsers.
