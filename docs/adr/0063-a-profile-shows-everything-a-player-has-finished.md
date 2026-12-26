# 0063: A profile shows who the player is and everything they have finished

Status: Accepted (2026-12-26)

Adds to [0052](0052-progress-leads-with-what-to-do-next.md), [0054](0054-players-choose-a-name-and-an-avatar.md) and [0060](0060-the-menu-follows-what-you-came-to-do.md).

## Context

A signed-in player had an Account page with their name, a form and the ways to leave. Nothing on it said what they had done. Progress does, but it leads with what to do next, and it also counts labs and lessons, which are only saved in the browser. The same player sees other numbers there on another device.

The site doesn't save when something was solved, so a streak, a calendar or a history isn't possible.

## Decision

1. Profile looks back and Progress looks ahead. Profile has the name, the avatar, the month the player joined, and how much they've finished. What's half done, what to do next and skills stay on Progress, and Profile links there.
2. Profile counts everything a player can finish: bugs, incidents, code reviews, problems, labs and lessons, by difficulty where they have one. Labs and lessons are only saved in the browser, so those two numbers differ from device to device, and their cards say that they're saved in this browser only. Counting only what the account keeps would have given the same numbers everywhere, but somebody who mostly reads would have seen little of what they did.
3. The name and avatar are changed on the page itself. A button opens the form under them, and saving closes it. Until a player has chosen a name, the button asks them to.
4. Somebody who hasn't finished anything sees how much there is of each kind, and one link to start with, the same one that Progress leads with. The page only calls them new once the account has answered, because a new browser is empty for a returning player too.
5. Somebody who is signed out reads what an account is for, and can sign in from there.
6. The address is `#/profile`, with nothing in it that says whose it is. It shows the player who is signed in, and there's no address that shows them to anyone else.

## Consequences

- Something new to finish has to be added to the list in `web/src/profile/finishedRecord.ts`, with whether the account keeps it.
- If the account keeps labs and lessons one day, the note on their cards goes.
- If profiles become public, that's a new decision, as 0054 says about names.
