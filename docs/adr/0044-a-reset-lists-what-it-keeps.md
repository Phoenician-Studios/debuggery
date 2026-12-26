# 0044: A reset lists what it keeps, not what it deletes

Status: Accepted (2026-12-25)

## Context

"Reset my progress" deletes what a player has done and written in this browser. Bug Hunt did that by calling one function for each feature. Every new feature had to be added there by hand, and that was forgotten more than once. The code written for Problems survived a reset for days, although everything around it was gone.

A list of what to delete also fails without a sign. The site says that the progress is gone, and nobody notices what's still there.

## Decision

1. A reset deletes every key that starts with `debuggery.`, except the ones on a short list in `web/src/player-progress/resetPlayerProgress.ts`.
2. Two kinds of keys are on the list:
   - **Settings**, such as the language of the data structure pages or the width of a column. They say how somebody likes the site and nothing about what they've done.
   - **Bookkeeping**, which has to survive for the reset itself to hold. The sync record says that the player's account hasn't heard about the reset yet. Without it, the account would bring everything back at the next sync. The lists of counted plays keep a browser from counting the same solve twice.
3. The keys on the list are imported from the modules that own them, so renaming one can't leave it off.
4. Whether something is started or done, and whether there's anything to reset, is answered in one place too, `web/src/player-progress/playerProgress.ts`. Each feature still decides what done means for its own pages.

## Consequences

- New progress is deleted without anybody doing anything. A kind of item that the module doesn't know is a type error, and the tests then ask for a saved example of it.
- A new setting that nobody adds to the list is lost in a reset. The player picks it again.
- **A new kind of bookkeeping has to be added.** This is the mistake that costs something, because deleted progress can come back. The tests cover the sync record, and can't know about one that doesn't exist yet.
- Keys that old versions left behind go as well.
- Every key we save has to start with `debuggery.`, or a reset misses it.
- The reset is now downloaded after the map, since it needs to know about every feature. Bug Hunt no longer waits for that. The button is the last thing in the list beside the map, so nothing moves when it arrives.
- What a reset deletes on the player's other devices stays as it is: scores, opened Galaxies and solved Problems ([0006](0006-players-save-progress-with-github.md)).
