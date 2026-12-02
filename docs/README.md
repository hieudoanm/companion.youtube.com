# youtube.com tools — Product Specification

Product strategy · Functional requirements · Architecture · Delivery roadmap

> The normative implementation set is [`00`–`12`](#normative-documents).
> Where this document and the numbered documents disagree on implementation
> detail, the numbered documents govern.

## Normative documents

| #   | Document                                                 | Governs                                      |
| --- | -------------------------------------------------------- | -------------------------------------------- |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                     |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional/non-functional requirements       |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour                       |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios          |
| 04  | [`04-architecture.md`](04-architecture.md)               | Package boundaries, message flow             |
| 05  | [`05-data-model.md`](05-data-model.md)                   | Storage keys, page kinds, DOM contracts      |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | Extension message contract, storage schema   |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Block notice, quick-actions panel, popup UX  |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy   |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, fixtures, acceptance criteria   |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Phased delivery plan                         |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases, GitHub Pages, packaging        |
| 12  | [`12-operations.md`](12-operations.md)                   | Operations: monitoring, security, rollback   |

---

## 1. Product vision

A browser extension that declutters youtube.com: **YouTube Companion** hides
Shorts everywhere and adds watch-page quick actions — stripping playlist
params and offering Not interested / Save to Watch Later under the player —
plus a landing site with download instructions.

## 2. Target users

| Persona            | Primary need                                  | Desired outcome                  |
| ------------------ | --------------------------------------------- | -------------------------------- |
| Distracted viewer  | Stop Shorts recommendations                   | Clean feed, no Shorts surfaces   |
| Deliberate viewer  | Faster video feedback actions                 | One-click Not interested / Save |
| Privacy-conscious  | No tracking, minimal permissions              | Local-only DOM extension         |

## 3. Scope and priorities

- **P0** — Shorts hiding (feed, shelves, guide, `/shorts/` block notice),
  watch-page playlist-param strip, quick-actions panel, popup toggles,
  MV2+MV3 builds.
- **P1** — Landing site, release automation, install scripts.

## 4. Functional requirements

See [`01-requirements.md`](01-requirements.md).

## 5. User journeys

### Journey A — Browse without Shorts

1. Open youtube.com → Shorts shelves and items never render.
2. Click a `/shorts/` link → full-screen block notice with "Back to YouTube".

### Journey B — Watch with quick actions

1. Open a watch URL carrying `?list=…&index=…` → params stripped in place.
2. Quick actions panel under the player → Not interested / Save to Watch
   Later drive YouTube's own menus.

## 6. Application surface

| Surface                       | Purpose                                            |
| ----------------------------- | -------------------------------------------------- |
| `packages/extensions/browsers`| MV2+MV3 extension: content script + popup          |
| `packages/landing`            | Next.js static site → GitHub Pages                 |

## 7. Technical architecture

See [`04-architecture.md`](04-architecture.md) and [`architecture.md`](architecture.md).

## 8. Current implementation status

Extension implemented: Shorts sweep + block notice, playlist-param strip,
quick-actions panel with both actions, popup toggles; vitest coverage on all
lib modules; landing site with downloads page.

## 9. Non-functional requirements

See [`01-requirements.md`](01-requirements.md).

## 10. Design and UX

See [`07-ui-ux-design.md`](07-ui-ux-design.md).

## 11. Testing strategy

See [`09-testing-strategy.md`](09-testing-strategy.md).

## 12. Deployment

See [`11-deployment.md`](11-deployment.md) and [`12-operations.md`](12-operations.md).

## 13. Contributing

See [`AGENTS.md`](../AGENTS.md).

## 14. License

See [LICENSE](../LICENSE) (MIT).
