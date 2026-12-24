# 0025: A lab keeps every Run as a design, and plays it again when it's needed

Status: Proposed (2026-12-24)

## Context

Improving a design means changing something, running it again and seeing what the change did. The ticket sale only remembered the last two Runs, drew the older one faintly behind the newer one, and lost both on a reload. A player who tried five designs couldn't go back to the third.

A full report of one evening is about 120 kB. Twenty of them would take half of the 5 MB a browser gives the whole site.

## Decision

- The browser saves each Run's design, its night, the guess and how it did against the Targets. It doesn't save the evening. The simulation gives a design the same evening every time, so the page plays it again when the player opens it.
- The player can compare the latest Run with any earlier one on the same night, and start again from the design of any Run. Runs on different nights aren't compared, because the crowd is different.
- It keeps 20 Runs. The oldest goes first, except one that solved the Blueprint.
- The saved data carries a version of the model. Raise `modelVersion` in `savedSession.ts` when a change to the model gives a design other results, so nobody compares Runs from two different models.
- The page uses the shared workspace: the brief and the design on the left, the system in the middle, and what broke on the right. Each number stands next to its goal. What a Run adds never moves the diagram on a wide screen.
- The page shows what broke and when, and never recommends a change. Working that out is the exercise.

## Consequences

- After a reload, the replay takes about a second to come back. The numbers are there right away.
- Changing the model means deciding whether old Runs still hold. Forgetting to raise the version leaves results on the page that the simulation no longer gives.
- Runs stay in one browser. An account doesn't save them.
