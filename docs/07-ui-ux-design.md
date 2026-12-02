# 07 — UI/UX design

## Block notice (Shorts)

- Full-viewport overlay, `z-index: 2147483647`, 72% black scrim.
- Centered card: `#0f0f0f` background, `#f1f1f1` text, 16 px radius,
  Roboto stack (matches YouTube's own type).
- Copy: "Shorts are blocked" / explanation / primary button "Back to
  YouTube" (`#f03` pill, YouTube-red).

## Quick actions panel

- Host `<div id="ytc-quick-actions">` inserted before `#below` on watch
  pages; open shadow root isolates styles.
- Section: uppercase "QUICK ACTIONS" label (`#606060`), row of pill
  buttons (`#fff` bg, `#d3d3d3` border, 18 px radius, Roboto 13 px), status
  line below.
- Status messages: "Working…" → success copy or fallback hint referencing
  the native ••• menu.
- Palette mirrors YouTube light UI; the panel does not theme-switch (page
  is always YouTube's own theme).

## Popup

- 320 px wide, YouTube-ish light palette (`--accent: #f03`).
- Header: `youtube` wordmark + `companion __BUILD_VERSION__` tag.
- "Features" card: two toggle rows with title + one-line description.
- "How it works" card: four-step explanation list.
- Status line shows active page kind or prompts to open youtube.com.

## Landing site

- DaisyUI themes `youtube` (light, YouTube-red primary `#d50000`) and
  `youtube-dark` (`#ff4d4d` primary on `#0f0f0f`-family neutrals).
- Inter via `next/font`; mono stack reserved for commands/snippets.
- Homepage hero shows a mock quick-actions card; `/downloads` lists
  Chromium/Firefox/source asset groups.
