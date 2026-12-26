# 0050: Labs have pages of their own

Status: Accepted (2026-12-26)

Carries out point 5 of [0047](0047-one-module-for-addresses-and-pages-for-topics.md) for the system design labs, the way [0049](0049-incidents-and-code-reviews-have-pages.md) does for incidents and code reviews.

## Context

A lab was at `#/blueprints/<id>`, so a link to one showed the home page's preview. Blueprint is the code's word for it. A player reads "lab" everywhere, and the list is at `#/labs`.

A lab's page is long before anybody has done anything: the requirements, the numbers, the calls, the design the team started with, the targets and a diagram. All of it is part of the task. What gives something away comes after a run: which part gave way, what engineers call that, and the walkthrough of a design that works.

## Decision

1. A lab's page is at `/labs/<id>`, and `#/blueprints/<id>` leads there. The code keeps calling it a Blueprint.
2. The page has everything a player sees before the first run, and the app takes it over. The form shows the first design and can't be changed until the app is there.
3. The guesses under "What will break first?" are in the page too. A player chooses from the same list before the first run, and nothing says which one is right. Leaving them out would push everything below them down when the app arrives.
4. For somebody who has been here before, the app fills in their design, estimate, guess and runs once it arrives. The first step then starts open instead of folded, so that what they're reading doesn't move.
5. `pnpm build` stops when a lab's page has what engineers call one of its weak spots, the explanation of one, or a sentence from its walkthrough.

## Consequences

- A new lab has to be in `web/src/blueprints/labs.ts` as well as in `catalog.ts`. A test compares the two.
- Without scripts, somebody can read the task and the first design, but not run it.
- The next thing to move is the bugs. Many of their ids name the bug, so they need new names first.
