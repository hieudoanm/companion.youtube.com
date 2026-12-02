# 00 — Overview

Product vision and scope for `youtube.com` tools.

- **What it is:** a browser extension injecting a usage widget into
  youtube.com — a pill plus expandable panel showing rate-limit windows
  (5-hour session, weekly buckets) fetched from YouTube's usage API — and a
  companion landing site.
- **Why it exists:** YouTube's plan limits aren't visible while chatting;
  the widget surfaces them without leaving the page.
- **Surfaces:** `packages/extensions/browsers` (webpack dual build →
  `dist/v2` MV2 + `dist/v3` MV3) and `packages/landing` (Next.js static
  export → GitHub Pages).
- **Scope boundary:** read-only usage display; host permissions stay
  scoped to `youtube.com` / `*.youtube.com`; no message sending, no scraping
  of chat content.
