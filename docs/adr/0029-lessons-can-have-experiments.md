# 0029: A Lesson can have experiments that the reader changes

Status: Accepted (2026-12-23)

## Context

A Lesson explains with text, code that CI has run, and Walkthroughs. All of them show one case. Some ideas only surprise you when you change the numbers yourself: three tries in three services make 27 calls, and longer waits don't break up a crowd.

| Option                                | Why it's good                            | What it costs                                                    |
| ------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------- |
| Let readers edit the example's code   | Already works for JavaScript             | You have to read the code first, and Java and SQL can't run here |
| Send them to a Blueprint              | Has a real simulation                    | Takes 25 minutes, and teaches several ideas at once              |
| A small model in the middle of a text | One idea, tried out where it's explained | Each one is a component to write and test                        |

## Decision

A Lesson's Markdown can ask for an Experiment by name, in an `experiment` block, right after the text that explains the idea.

- **One idea each.** It has at most three settings, and starts in the state that goes wrong.
- **No Run button.** The result follows every change.
- **The result is in words first.** A sentence says what happened and a screen reader announces it. The picture shows the same thing.
- **The model is a plain function** with its own tests. Where it needs luck, a seed makes it repeat.
- **It loads by itself**, only in Lessons that have one. If it can't load, a line says so and the Lesson goes on. The text has to make sense without it.

It's not a game. Nothing is scored, saved or counted.

## Consequences

- Fields that Blueprints and Experiments share moved to `web/src/fields/`.
- An Experiment simplifies, so its text says what the model assumes.
- Lessons get longer. We add one only where changing a number teaches more than another example would.
