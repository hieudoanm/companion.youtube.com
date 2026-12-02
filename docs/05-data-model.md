# 05 — Data model

The extension stores no user data beyond two boolean preferences.

## Storage (`chrome.storage.sync`)

| Key          | Type    | Default | Effect                                                      |
| ------------ | ------- | ------- | ----------------------------------------------------------- |
| `hideShorts` | boolean | `true`  | Sweep Shorts + show `/shorts/` block notice                 |
| `watchTools` | boolean | `true`  | Strip playlist params + inject quick actions (watch + feed) |

Reads treat anything `!== false` as enabled, so missing keys default on.

## Page kinds (`pageKind(url)`)

| Kind     | Match                             | Behaviour                              |
| -------- | --------------------------------- | -------------------------------------- |
| `shorts` | pathname `/shorts` or `/shorts/*` | Block notice (when hideShorts on)      |
| `watch`  | pathname `/watch`                 | Param strip + quick actions injection  |
| `feed`   | pathname `/`, `/feed`, `/feed/*`  | Per-video quick actions list injection |
| `other`  | everything else                   | Shorts sweep only                      |

## DOM contracts (YouTube custom elements)

Selectors the extension depends on — all verified against current markup:

- Watch anchors: `ytd-watch-flexy #below`, `#player`,
  `ytd-watch-metadata`, `ytd-watch-flexy` (insertion fallbacks, in order).
- Feed anchors/items: first visible `ytd-rich-item-renderer`, fallback
  prepend into `ytd-browse #contents`; items tagged `data-ytc-hidden` are
  skipped. Card menu button: `#menu`/`ytd-menu-navigation-renderer` button
  labelled "Action menu".
- Action buttons: `#actions`, `#top-level-buttons-computed`,
  `ytd-watch-metadata` → `button`/`yt-icon-button`/`yt-button-renderer`.
- Overflow menu: `ytd-menu-popup-renderer` containing
  `ytd-menu-service-item-renderer` or `yt-list-item-view-model`.
- Shorts items: `ITEM_SELECTOR` in `lib/shorts.ts` (rich/grid/reel/playlist/
  compact/video renderers, guide entries, chip-cloud chips, reel shelves).
- Shorts links: `a[href^="/shorts"]` + absolute variants for
  `youtube.com`/`www.`/`m.` hosts.

## Message contract

`GET_STATE_ACTION` (`'YOUTUBE_COMPANION_STATE'`) → `CompanionState`:

```ts
{
  hideShorts: boolean;
  watchTools: boolean;
  page: 'shorts' | 'watch' | 'other' | null;
}
```
