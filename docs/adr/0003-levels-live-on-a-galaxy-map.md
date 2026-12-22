# 0003: Levels live on a galaxy map

Status: Accepted (2026-12-22)

## Context

A flat list worked for five Levels, but it says nothing about how they relate or where to go next, and there will soon be many more. Clement wants choosing a Level to feel like travelling through space, with other languages as other Galaxies that open as you finish the ones before.

## Decision

- Each language family is a Galaxy. JavaScript and TypeScript share the first one, and finishing every Star in it opens Java. Galaxies with no Levels yet sit behind a paywall that is openly a joke and asks for nothing.
- A Level's Constellation comes from the language and topics it already has, and its position is computed from its id and its place in the list. Adding a Level needs no map work.
- The sky is drawn with a small WebGL 2 renderer of our own, not a 3D library. We only need glowing points and a camera.
- The canvas and the links over it are decoration as far as assistive technology is concerned. The Star index beside the map is an ordinary list with the same links, and it's what the keyboard and screen readers use.
- Locks are part of the game, not a permission. The site is static, so every Recording already reaches every browser. A shared link opens a Level in a locked Galaxy, and `#/admin` opens every Galaxy that has Levels.

## Consequences

- Topics now decide where a Level appears: `security`, `async/await`, `promises` and `JPA` each lead to a Constellation. The rules are in `web/src/galaxy/galaxies.ts`.
- A Galaxy that has been earned stays open, even when new Levels arrive in the one that led to it.
- Without WebGL the map still works, minus the scenery. With reduced motion, flights become cuts and nothing twinkles.
- Anything new on the map has to be added to the Star index too.
