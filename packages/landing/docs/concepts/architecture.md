---
title: Architecture
order: 20
---

# Architecture

YouTube Companion is a small Manifest V3/V2 extension — content script, popup,
no remote code.

## Entries

| Entry     | Role                                                                                                           |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| `content` | Runs on youtube.com: Shorts sweeper, playlist-param cleanup, quick-action injection, per-feature toggle checks |
| `popup`   | Toolbar UI: per-feature toggles + active-page status (`storage.sync`)                                          |

## Feature map

```
youtube.com page load / SPA navigation
        │
        ├─ Shorts sweeper ──► removes /shorts/ links (feed, shelves, guide)
        │                    direct /shorts/ visit → block notice
        │
        ├─ URL cleaner ─────► history.replaceState strips ?list= ?index=
        │                    (no reload, history preserved)
        │
        └─ Quick actions ───► shadow-DOM section under player + feed cards
                             Not interested → YouTube ⋯ menu
                             Save to Watch Later → Save menu
```

## Driving YouTube's own UI

The quick actions don't reimplement YouTube behavior — they **click YouTube's
own menus**: the "More actions" (⋯) menu for _Not interested_, and the Save menu
(or card menu → _Save to playlist → Watch later_) for watch-later. That keeps
recommendations, playlist state, and account data exactly as YouTube intends;
the extension only removes the extra clicks.

## Shadow DOM

Injected UI (quick actions, block notice) renders inside a **shadow root** —
YouTube's CSS can't restyle or break it, and its styles can't leak into the
page.

## Builds

One TypeScript source, webpack dual build: `dist/v3` (MV3) and `dist/v2` (MV2
for legacy Firefox). `make package` emits
`youtube-companion-v{2,3}.{zip,xpi,crx}`; `make lint` runs `web-ext lint` on
both.

## Permissions surface

- Host permissions: `youtube.com` / `*.youtube.com` only.
- APIs used: `storage` (toggles), `tabs`/`scripting` for message routing.
- **No external requests** — DOM-only, same-origin; the extension never calls
  YouTube's private APIs or any third-party host.
