# 00 — Overview

Product vision and scope for `companion.youtube.com` tools.

- **What it is:** a browser extension that (a) hides YouTube Shorts on every
  page — feed items, shelves, guide entries — and shows a block notice on
  direct `/shorts/` visits, and (b) on watch pages strips `?list=`/`?index=`
  playlist params and injects a _Quick actions_ panel (Not interested, Save
  to Watch Later) under the player. Plus a companion landing site.
- **Why it exists:** Shorts dominate recommendations and watch URLs silently
  enqueue autoplay playlists; the extension removes both frictions locally.
- **Surfaces:** `packages/extensions/browsers` (webpack dual build →
  `dist/v2` MV2 + `dist/v3` MV3) and `packages/landing` (Next.js static
  export → GitHub Pages).
- **Scope boundary:** DOM-only enhancements on youtube.com; host permissions
  stay scoped to `youtube.com` / `*.youtube.com` / `m.youtube.com`; no
  message sending, no history scraping, no external requests.
