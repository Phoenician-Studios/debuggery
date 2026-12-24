# 0022: Bug Hunt is a map and a list

Status: Accepted (2026-12-24)

Adds to [0003](0003-levels-live-on-a-galaxy-map.md) and [0017](0017-a-map-to-explore-and-a-place-to-work.md).

## Context

The map is a good place to wander. It's a poor place to look for "a medium TypeScript bug I can do in ten minutes": it groups Levels by language and topic, and there's no way to ask for the rest.

## Decision

- `#/bugs` lists every Level, with a search and filters for language, difficulty, skill, time and progress. A switch at the top goes between the list and the map, and the menu opens whichever one was used last.
- The filters are in the address, such as `#/bugs?language=java&difficulty=easy`. A filtered list can be shared, and the way back from a Level leads to it.
- A row shows the first sentence of the bug report and never the topics or the skill, because "Concurrency" beside a title is half the answer. Searching for a topic and filtering by skill still work, for players who ask.
- A locked Level is in the list and says what opens it. The rules for what's locked don't change.
- A galaxy without Levels says "Not built yet" and has no padlock. A lock is for something a player can open.

## Consequences

- The first sentence of a bug report now has to make sense alone.
- The bug reports download with the list and not with the home page, which only needs titles.
