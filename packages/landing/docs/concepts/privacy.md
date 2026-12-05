---
title: Privacy
order: 21
---

# Privacy

YouTube Companion is local-only by design.

## What it does

- Observes and modifies the DOM of youtube.com pages you're already viewing —
  hiding Shorts, cleaning URLs, injecting action buttons.
- Stores per-feature toggles in `storage.sync`.
- Clicks YouTube's own menus on your behalf when you press the injected buttons.

## What it does not do

- **No telemetry, analytics, or tracking** — zero network calls to any host;
  everything happens inside the page.
- **No API access** — it never calls YouTube's internal APIs, never reads
  cookies or tokens, never touches your account data directly. Actions go
  through the same menus a human would click.
- **No history or watch-data collection** — it doesn't log what you watch, save,
  or dismiss.
- **No broad permissions** — host access is scoped to
  `youtube.com`/`*.youtube.com`; it cannot see or modify any other site.

## Data stored

Only `storage.sync` booleans — one per feature toggle plus the master enable
flag (all default on). That syncs across your browsers via the browser's own
sync service; the extension itself stores nothing else — no caches, databases,
or history.
