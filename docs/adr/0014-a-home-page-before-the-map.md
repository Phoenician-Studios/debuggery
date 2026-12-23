# 0014: A home page before the map

Status: Accepted (2026-12-23)

Replaces the part of [0008](0008-three-sections-and-pages-that-load-alone.md) that makes Bug Hunt the home page.

## Context

The site opened on the galaxy map. It looks good, and it left a new visitor to work out what Debuggery is from a side panel. "How it works" sat below the map, where few people would scroll. The map was also the biggest thing the first visit had to download.

## Decision

- `#/` is a home page. It says what Debuggery is, what makes it different and where to start. The logo leads there.
- The map moves to `#/bug-hunt`. The other addresses stay the same. An old link to the map opens the home page, one click away from it.
- A visitor can solve a tiny bug on the home page. It isn't a Level, it has no score, and nothing about it is saved. A test runs its code, because the page says that what it shows really happened.
- Someone who has solved a Level still gets the home page, with a button back to the map. Sending them on automatically would leave them no way to read it again.
- The menu keeps its three sections. The home page isn't one of them.
- The pictures on it are stills of our own map, so the page doesn't download the code that draws the sky. That code loads in the background once the home page is on screen.

## Consequences

- The first load is 102 kB, down from 124. The budget in [performance.md](../performance.md) now measures the home page, not the map.
- Returning players are one click further from the map unless they bookmark it.
- The stills have to be taken again if the look of the map changes much.
- Signing in with GitHub returns to the map, where the sign-in button and its messages are.
