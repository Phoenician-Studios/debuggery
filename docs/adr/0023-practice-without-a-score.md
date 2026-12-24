# 0023: Levels can be practiced without a score

Status: Accepted (2026-12-24)

## Context

A Probe costs 10 points. That makes a scored round tense, which is the idea, but it also teaches someone new to guess before they look. Looking first is the habit the site is there to build.

## Decision

- Every Level can be practiced or played for a score. In practice, Probes, wrong lines and wrong fixes cost nothing, and no score is shown.
- Someone new starts in practice. Someone who already has a score goes on scoring, so nothing changes for them. The choice is on the Level until the first move, and the browser remembers it.
- Practicing lights the star and counts toward opening a galaxy, because the bug was found and fixed either way. The lists say "Solved in practice" where a score would be.
- A Star lit in practice is saved as a best score of 0. A scored round is always worth at least 10 points, so 0 can't mean anything else, any real score replaces it, and practicing again never lowers one.
- Practice ends with an offer to play the next Level for a score. It doesn't suggest the same Level, whose answer the player has just seen.
- The scoring rules don't change.

## Consequences

- Progress saved to an account needs no new field, and older versions of the site read it as solved.
- Code that shows a best score has to use `resultText`, or it will say "0/100".
- Incidents already have free evidence and hints, so they stay scored.
