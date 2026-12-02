# 01 — Requirements

## Functional requirements

| ID   | Requirement                                                                  |
| ---- | ---------------------------------------------------------------------------- |
| FR-1 | Hide every feed/grid item whose anchor href targets `/shorts/`               |
| FR-2 | Hide standalone Shorts shelves (`ytd-reel-shelf-renderer`) and guide entries |
| FR-3 | On direct `/shorts/*` navigation show a blocking notice with a way back      |
| FR-4 | On `/watch` pages remove `list` and `index` query params without reload      |
| FR-5 | Inject a Quick actions section under the watch-page player                   |
| FR-6 | "Not interested" drives YouTube's More-actions → Not interested menu         |
| FR-7 | "Save to Watch Later" drives YouTube's Save → Watch later menu               |
| FR-8 | Per-feature toggles persisted in `storage.sync`, applied live                |
| FR-9 | MV2 (Firefox) and MV3 (Chromium) builds from one source                      |

## Non-functional requirements

| ID    | Requirement                                                                 |
| ----- | --------------------------------------------------------------------------- |
| NFR-1 | No network requests beyond extension assets; no telemetry                   |
| NFR-2 | Host permissions limited to youtube.com hosts                               |
| NFR-3 | Sweeps must be idempotent and cheap under YouTube's MutationObserver volume |
| NFR-4 | Injected UI must not depend on or leak into page CSS (shadow DOM)           |
| NFR-5 | Works across YouTube SPA navigations (`yt-navigate-finish`, popstate)       |
