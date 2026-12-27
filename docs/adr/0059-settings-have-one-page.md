# 0059: Settings have one page, and stay in the browser

Status: Accepted (2026-12-26)

Adds to [0044](0044-a-reset-lists-what-it-keeps.md). Takes the ways to leave an account from the Account page, which [0054](0054-players-choose-a-name-and-an-avatar.md) mentions.

## Context

The site remembered four choices, and each could only be changed where it's used: practice or a score, the map or the list, the depth on Learn, and the language of the data structure and algorithm pages. "Reset my progress" was at the end of the Bug Hunt list, although it deletes the progress of the whole site. "Sign out everywhere" and "Delete account" were on the Account page.

## Decision

1. `#/settings` has those four choices, a way to reset progress, and, for somebody who is signed in, the ways to leave their account. It works without an account.
2. A choice is a setting when it counts beyond the page it's made on. The width of a column and the subjects picked in Interview practice stay where they are, because they only make sense there.
3. Each choice can still be made where it's used. Both places read the same saved value, so neither can be out of date.
4. What can't be undone, a reset and deleting the account, comes at the end of the section it belongs to, in a box with a red border. The box says what goes and what stays, and a dialog asks once more. Signing out everywhere can be undone by signing in, so it has neither.
5. The Account page goes. The name, the avatar and who is signed in are on the profile ([0063](0063-a-profile-shows-what-a-player-has-done.md)), and what was left is here. `#/account` opens the profile, because links to it are still around. Settings takes its place in the menu under the player's name.
6. Settings stay in the browser. Saving them to the account would add to what we store about a player, and needs a decision of its own.

The other way to set those two apart was one red section at the end of the page. It would put the reset, which works for everyone, together with an account that most visitors don't have, and take it away from the text about shared computers that explains when to use it.

## Consequences

- `web/src/settings/settings.ts` lists the settings. The page and the reset both read that list, so a new setting on the page can't be lost in a reset.
- Somebody who plays on two devices sets each of them up.
- "Reset my progress" is still at the end of the Bug Hunt list as well, with the same dialog.
