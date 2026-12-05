---
title: Troubleshooting
order: 12
---

# Troubleshooting

## Shorts are still visible

- **Page needs a reload** — the sweeper runs on page load and on YouTube's own
  navigation events; refresh after installing or after YouTube's UI changes.
- **Feature toggled off** — check the popup; Hide Shorts has its own switch.
- **YouTube A/B test** — YouTube constantly reshuffles its DOM. If a section of
  Shorts survives, the selector missed that surface — check for an extension
  update.

## Quick actions don't appear under the player

- The actions inject into the watch page layout — they appear once the player
  finishes loading. On very slow connections give it a moment.
- YouTube experiments can move the injection anchor; a page reload usually
  re-triggers the injector.
- Check the popup — the quick-actions feature has its own toggle.

## "Not interested" / "Save to Watch Later" do nothing

These actions drive YouTube's **own menus** (the ⋯ menu and Save menu). If
YouTube changes those menus' DOM, the click path can miss — reload the page and
retry; if it persists, check for an extension update.

## Playlist params keep coming back

Cleanup strips `?list=`/`?index=` via `history.replaceState` as you navigate.
Params added _after_ load by YouTube's own scripts may survive until the next
navigation — that's expected; the extension cleans on each watch-page load.

## Firefox temporary add-on disappeared

`about:debugging` temporary add-ons are removed on browser restart — that's
browser policy, not a bug. Install the `.xpi` for a permanent MV3 add-on.

## Still stuck?

Open `chrome://extensions` → YouTube Companion → **service worker** (inspect)
for background logs, or the page console on youtube.com for content-script logs.
The extension ships a tagged logger — errors there usually name the failing
step.
