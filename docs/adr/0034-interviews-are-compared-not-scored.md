# 0034: A Practice interview is compared by the player, and never scored

Status: Accepted (2026-12-24)

## Context

Lessons, Experiments and Blueprints teach the parts of system design. In an interview you get an open question and have to say something yourself, and nothing on the site practiced that. An open answer can't be checked by a test the way a fix can.

| Option                                    | Why it's good                         | What it costs                                                       |
| ----------------------------------------- | ------------------------------------- | ------------------------------------------------------------------- |
| Multiple choice                           | Easy to check                         | Recognizing an answer is much easier than giving one                |
| Let a language model judge the answer     | Feedback on what was really written   | Needs a paid service and a server, and it can praise a wrong answer |
| Show a strong answer, the player compares | Free, private, and works out loud too | Some people skip ahead, and nobody corrects a mistaken comparison   |

## Decision

The player answers each of the five Design steps, out loud or in a text field, and then opens a strong answer next to their own.

- **Trust.** Comparing works with an empty field, because answering out loud is the better practice.
- **Ticks, no score.** The player ticks the points they had. The end lists the others by the page that explains them, without a count.
- **Not the only answer.** Where the design is decided, the text names another good choice and what it costs.
- **In the browser only.** Answers are never sent anywhere or added to an account. "Start again" and resetting all progress delete them.

## Consequences

- A strong answer is a claim about what's good, so it gets the same review as a Lesson.
- An interview never shows as solved, and Progress can only say that one was started.
- The ids of the points are saved with the answers, so they can't be renamed.
