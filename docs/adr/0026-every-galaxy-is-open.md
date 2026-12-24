# 0026: Every galaxy is open from the start

Status: Accepted (2026-12-24)

Replaces the lock in [0003](0003-levels-live-on-a-galaxy-map.md) and what [0022](0022-bug-hunt-as-a-list.md) says about locked Levels. The rest of both still stands.

## Context

Java opened once every Star in JavaScript & TypeScript was lit. That made the map feel like a journey, but it asked a Java engineer to solve two dozen bugs in another language before the ones they came for. Experienced engineers should be able to start with the hard parts, and the list already shows what's gentle and what isn't.

## Decision

- Every Galaxy that has Levels is open to everyone, on the map, in the list and on Progress.
- Galaxies without Levels still say "Not built yet", and their joke paywall stays.
- Next up still leads through one Galaxy before it suggests another, so someone who wants a path has one.
- The admin view no longer opens Galaxies, because none are closed. `#/admin` keeps the test of how smoothly the map runs.

## Consequences

- Browsers and accounts still hold which Galaxies were opened, and the API still accepts it. Nothing reads it, but dropping it would need a migration and would break pages that are still open on the previous version.
- A new Galaxy can't be held back as a reward. If something should be earned one day, it shouldn't be the Levels.
