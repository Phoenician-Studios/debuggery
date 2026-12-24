# 0035: Code reviews have planted problems that CI proves

Status: Accepted (2026-12-24)

## Context

Reading somebody else's change and deciding whether it can merge is daily work, and more of it now that a tool may have written the change. It's also a common interview exercise. A Level doesn't train it: there the player knows that something is broken, and that it's one thing. A reviewer doesn't know whether anything is wrong, has to tell what matters from what doesn't, and writes to a person.

A review has no single right answer, and we can't grade free text without paying for a model.

| Option                                    | Why it's good                           | What it costs                                                   |
| ----------------------------------------- | --------------------------------------- | --------------------------------------------------------------- |
| Grade what the player writes with a model | Closest to the real thing               | Money for every play, and grades nobody can check               |
| Show an answer and let players compare    | Nothing to get wrong                    | No sign of what was missed, so it's easy to agree with yourself |
| Comments on lines, each of a certain kind | Can be checked, and is how review works | Fair comments that nobody planned for need an honest answer     |

## Decision

- A **Code review** has its own folder, `reviews/<id>/`, and its own page, `#/reviews/<id>`, inside Bug Hunt. It isn't a Level and has no Star. The menu keeps its five sections ([0018](0018-five-sections.md)), and the home page gets a fifth way in beside the four of [0019](0019-the-home-page-shows-the-work.md).
- The player comments on a line by picking what kind of problem it has: correctness, security, performance, a missing test or taste. They can write the comment too, but it's for themselves and isn't graded. Then they approve the pull request or request changes.
- Every **planted problem** is proven in CI by a Hidden test that fails, or for a missing test, by deleting the rule and seeing the pull request's own tests pass. A nit is a matter of opinion, so it needs no proof.
- Every review has at least one **decoy**, a line that looks wrong and has a Hidden test that shows it's right.
- Problems say how serious they are: blocking, non-blocking or nit. One that blocks makes requesting changes the right decision. A review can also have none, and then approving is right.
- Scoring: 80 points are shared by the problems that are more than nits, and 20 go to the decision. Seeing a problem and naming another kind earns three quarters. A comment that isn't about a problem costs 5, or 2 for a matter of taste, so commenting on every line doesn't pay. Playing without a score comes first, as on Levels ([0023](0023-practice-without-a-score.md)).
- A comment we have no answer to is told so: we didn't plan for it, and it may well be fair.
- Somebody reviews each pull request without knowing the answers before it's merged. What they find beyond the plan is fixed or added.

## Consequences

- Reviews cost nothing to host, and the answers can be checked by anyone who reads the tests.
- A fair comment we didn't plan for still costs a scored player 5 points. The review without the answers is what keeps that rare.
- Comments belong to lines of the diff, so changing a pull request after its release starts a player's unfinished review again.
- Best scores are saved next to the Levels' and Incidents' ([0006](0006-players-save-progress-with-github.md)), so a review can't share an id with either, and a test checks that. Unfinished reviews stay in the browser.
- The Skills on the Progress page don't count reviews yet. One review touches several, and its first Concept alone would say too little.
