# 0058: A profile shows who the player is and what their account keeps

Status: Accepted (2026-12-26)

Adds to [0052](0052-progress-leads-with-what-to-do-next.md), [0054](0054-players-choose-a-name-and-an-avatar.md) and [0057](0057-the-menu-follows-what-you-came-to-do.md).

## Context

A signed-in player had an Account page with their name, a form and the ways to leave. Nothing on it said what they had done. Progress does, but it leads with what to do next, and it also counts labs and lessons, which are only saved in the browser. The same player sees other numbers there on another device.

The site doesn't save when something was solved, so a streak, a calendar or a history isn't possible.

## Decision

1. Profile looks back and Progress looks ahead. Profile has the name, the avatar, the month the player joined, and what they've solved. What to do next, labs, lessons and skills stay on Progress, and Profile links there.
2. Profile counts only what the account keeps: bugs, incidents, code reviews and problems, each by difficulty. So it says the same on every device. There's no total over all four, because Progress has one that includes labs, and two different totals would look like a mistake.
3. The name and avatar are changed on the page itself. A button opens the form under them, and saving closes it. Until a player has chosen a name, the button asks them to.
4. Somebody who hasn't solved anything sees how much there is of each kind, and one link to start with, the same one that Progress leads with. The page only calls them new once the account has answered, because a new browser is empty for a returning player too.
5. Somebody who is signed out reads what an account is for, and can sign in from there.
6. The address is `#/profile`, with nothing in it that says whose it is. It shows the player who is signed in, and there's no address that shows them to anyone else.

## Consequences

- Something new that the account keeps has to be added to the list in `web/src/profile/solvedRecord.ts`.
- If profiles become public, that's a new decision, as 0054 says about names.
