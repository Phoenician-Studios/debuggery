# 0036: Questions are practiced out loud, and the player marks how it went

Status: Accepted (2026-12-24)

## Context

About 90 Lessons end with a question to explain out loud and the points a good answer covers. That's what somebody with an interview next week needs most, and they had to open the Lessons one by one to find it. The System design interview was on the Labs page, where nobody looks for an interview.

The site can't check a spoken answer. Recording or judging one would take a paid service that gets people's voices.

## Decision

1. `#/interviews` is one page for interview practice: the questions from the Lessons and data structure pages, and the System design interviews. It's part of Learn, with a card of its own on the home page. The menu keeps its five sections, because a sixth doesn't fit on a phone.
2. The player answers out loud, opens the points and says whether they covered them. The ones to ask again come first in the next round, then the new ones, then the ones that went well. The same two answers wait under the points at the end of a Lesson or a data structure page, and they set the same mark.
3. There's no score, timer or streak, and the answers don't count on Progress. They stay in the browser.
4. The questions are read from the pages they belong to when the site is built, so each one is written in one place.
5. Every question has an address, `#/interviews/questions/lesson/<id>` or `#/interviews/questions/topic/<id>`.

## Consequences

- Players can be too kind to themselves. The buttons ask about the points on the screen and not about a feeling, which helps.
- The marks don't follow a player to another device. Saving them would change what an account holds ([0006](0006-players-save-progress-with-github.md)).
- A new Lesson with an "Explain it" section shows up in the practice without any other change.
