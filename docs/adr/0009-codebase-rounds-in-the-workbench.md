# 0009: Codebase rounds live in the Workbench

Status: Proposed (2026-12-23)

## Context

Some companies run their technical interview on a real codebase: you get a small app you've never seen, a few bug reports and a feature request, and an hour. You read the code, decide what to fix first, write tests, fix the bugs and build the feature. A Level practises one bug in one or two files, and [0002](0002-quick-mode-and-workbench.md) says every Level is playable in Quick mode too. A round with several bugs and a feature can't be squeezed into Fix options without giving the answers away.

## Decision

- A **Round** is a small app in `rounds/<id>/`, played only in the Workbench. It isn't a Level and doesn't appear on the map.
- `project/BRIEF.md` sets the scene and lists the tasks the way teammates would write them: each bug as a Bug report, and the feature as a short spec. The shipped tests pass, as they often do in a real codebase where the bugs got through.
- Each task has its own Hidden tests, `hidden/test/round-<task>.test.ts`, so `pnpm workbench check` says which tasks are done rather than only pass or fail. It lists the names of the failing Hidden tests, never their code.
- `solution/` holds the reference solution, shown as a diff with a note on each task once everything passes or the player gives up.
- `near-misses/` holds believable wrong answers, each tied to one task. `pnpm rounds:check`, run in CI, proves the shipped code fails every task, the solution passes every task, and each near-miss fails its own.
- Rounds use JavaScript or TypeScript for now, and no packages, so they run with Node alone.

## Consequences

- Rounds don't depart from 0002, because they aren't Levels: Levels stay playable both ways.
- The site doesn't show Rounds. If the trial works, a later decision can list them in a section from [0008](0008-three-sections-and-pages-that-load-alone.md), probably Problems, with the Workbench command to start one.
- A Round is a lot more work to write than a Level, so there will be few of them. Each one should feel like a real team's code, not a puzzle.
- The check replays the player's new tests on the shipped code to see whether they catch anything, as it does for Levels. With several tasks it can only say that the new tests catch something, not which bug each one covers.
- Round apps can't use frameworks such as Angular yet. That would need packages installed in the player's copy, and a decision of its own.
