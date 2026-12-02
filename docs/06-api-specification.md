# 06 — API specification

The extension exposes no network API. Its "API" is the internal message and
storage contract between content script and popup.

## Messages (`chrome.runtime`)

### `GET_STATE_ACTION` — content → popup query

Request: `{ action: 'YOUTUBE_COMPANION_STATE' }`

Response `CompanionState`:

```json
{
  "hideShorts": true,
  "watchTools": true,
  "page": "watch"
}
```

`page` is `null` when the sender isn't a recognized YouTube page kind.

## Storage schema (`chrome.storage.sync`)

```json
{ "hideShorts": true, "watchTools": true }
```

Both optional; absent ⇒ enabled. Written only by the popup.

## DOM-level "API" — YouTube surfaces consumed

| Surface                                            | Use                                                     |
| -------------------------------------------------- | ------------------------------------------------------- |
| `ytd-menu-popup-renderer` items                    | Source of truth for Not interested / Watch later clicks |
| `#actions` / `#top-level-buttons-computed` buttons | More-actions and Save triggers                          |
| `history.replaceState`                             | Playlist-param stripping without reload                 |
| `yt-navigate-finish` event + `popstate`            | SPA navigation signals                                  |

No YouTube internal (Polymer) APIs are called — all interaction goes through
real DOM elements so YouTube's own handlers perform the actions.
