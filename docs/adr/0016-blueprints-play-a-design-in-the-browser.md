# 0016: Blueprints play a design in the player's browser

Status: Proposed (2026-12-23)

## Context

The System design Track explains ideas one at a time, each with a small example. Nothing on the site let players put those ideas together, or see a design fail. The usual ways to practice are a whiteboard question, where nothing runs, and drag-and-drop simulators, where much of the work is drawing.

The first Incident showed that people enjoy reading logs and database tables to work out what happened. A system design problem can offer the same.

## Decision

We add **Blueprints**. Each one gives the player a brief, a weak design to repair and a few targets.

- The player starts from a design that fails and changes about six decisions. At least half are numbers, because the hard part of system design is usually how much, not which.
- A simulation plays an evening of customers against the design, one event at a time. Logs, tables and customer stories come out of that same run.
- The simulation is plain TypeScript with a fixed seed, so a design always gets the same evening. It runs in a Web Worker in the player's browser. There is no server to pay for, and the site stays static.
- A second night, busier and with something breaking, follows the first. It stops a design from being tuned to one evening.
- Choices say what they do, never whether they're good. The reasons are in the results and in the walkthrough at the end.
- Unit tests prove that the first design fails, that at least two different designs pass both nights, and that each weak choice misses the target it should.
- Like an Incident, a Blueprint opens no Galaxy. It isn't scored either: it's solved or it isn't.

Blueprints are listed on the Problems page, above the coding Problems. The menu doesn't grow.

## Consequences

- A simulation leaves things out. Each Blueprint says what its own one ignores, and its numbers are made up at a realistic size.
- The simulation engine in `web/src/blueprints/engine/` can be reused, but each Blueprint needs its own model, tuned until more than one design works. That's more work than writing a Lesson.
- Solved Blueprints are remembered in the browser only. Saving them to an account needs a change to the API.
- The tabs and the styles for logs and tables moved out of the Incident folder, because both use them now.
