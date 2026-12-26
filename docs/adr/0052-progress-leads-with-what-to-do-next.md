# 0052: Progress leads with what to do next, and counts in bars

Status: Accepted (2026-12-26)

Adds to [0018](0018-five-sections.md).

## Context

The Progress page drew one small circle for every item: 43 for Bug Hunt, 169 for the Lessons. It grew with every Level and Lesson, it didn't say at a glance how far a player was, and what to do next came after all of it.

Three throwaway versions were compared, for a player partway through and for one who had just started: a dashboard of tiles, the whole catalog as a sky of stars, and two totals beside a list. The list answered "where am I, and what's next" fastest, and it only gets one row longer when an activity is added. The sky would have repeated the map, which is where the space theme belongs ([0017](0017-a-map-to-explore-and-a-place-to-work.md)).

## Decision

1. The page has two large totals: everything solved and everything read, kept apart as before. The solved one is split by difficulty in a bar, with the counts in words under it.
2. Practice is one list with each activity in it once. A row shows what was left half done there, or else what comes next, how far the activity is, and one link. Whatever has something half done comes first and what's all done comes last. The first row's link is the only cream button on the page.
3. A row names at most three half-done things. Any more are counted, as in "and 2 more", and are on the activity's own page.
4. Interview practice is a row only while a System design interview is half done. It has no count, because nothing in it is scored ([0036](0036-interview-practice.md)).
5. Someone who hasn't finished anything reads how much there is, such as "43 bugs", instead of zeros, and the first row says "Start here".
6. The page shows only what the browser saves. Nothing is saved with a date, so there are no streaks and no calendar.

## Consequences

- The page no longer grows with the catalog.
- A new activity needs one entry in `web/src/progress/activities.ts`: its name, its list, what its things are called and its icon.
- Difficulty is never told by color alone. A bar's parts run from easy to hard, a screen reader gets the counts as the bar's name, and the key under the total spells them out.
- From the fourth half-done thing in one activity on, the page only says how many there are.
