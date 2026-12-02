# 03 — User stories

## US-1 — Hide Shorts from my feed

**As a** YouTube viewer, **I want** Shorts shelves and items removed from
every page **so that** my recommendations stay video-focused.

**Acceptance:** given Hide Shorts enabled, browsing Home/Search/Subscriptions
shows no Shorts-linked items or reel shelves; toggling the feature off
restores them on next sweep.

## US-2 — Block direct Shorts visits

**As a** viewer who clicked a Shorts link, **I want** a clear notice instead
of the Shorts player **so that** I can return to normal browsing.

**Acceptance:** navigating to `/shorts/<id>` shows the overlay; "Back to
YouTube" navigates to the home page.

## US-3 — Strip playlist params

**As a** viewer opening a shared watch link, **I want** `?list=`/`?index=`
removed **so that** YouTube doesn't auto-queue the playlist.

**Acceptance:** `/watch?v=X&list=PL&index=3&t=10` becomes
`/watch?v=X&t=10` without reload; all other params survive.

## US-4 — One-click feedback

**As a** viewer who dislikes a video, **I want** a Not interested button
under the player **so that** I don't hunt through the ••• menu.

**Acceptance:** clicking it opens YouTube's More-actions menu and selects
Not interested; status confirms feedback was sent.

## US-5 — One-click Watch Later

**As a** viewer, **I want** Save to Watch Later under the player **so that**
saving takes one click.

**Acceptance:** clicking it opens the Save menu and selects Watch later.

## US-6 — Control features independently

**As a** user, **I want** separate toggles for Shorts hiding and watch tools
**so that** I can keep one without the other.

**Acceptance:** popup checkboxes persist across sessions and apply without
reinstalling.
