> The **cost of a built-in method** is the work it does behind a single call. `includes` on an array, for example, may check every item, so that one short line is O(n).

A line that's a single step and one that loops over a million items look the same on the screen. You don't have to learn every method by heart. Three questions tell you what a call must be doing.

## Three questions

- **Does it have to look at everything?** Searching a list, finding the largest, or comparing two texts goes through the items: O(n).
- **Does it have to move things along?** Adding or removing at the front or in the middle of an array shifts everything after it: O(n). At the end, nothing moves: O(1).
- **Does it give you a new copy?** Slicing, joining and converting copy what they return: O(size of the result).

## What matters most

- **Look for these inside loops.** One O(n) line is harmless. The same line in a loop over n items is O(n²), and it's the most common reason a page gets slow as the data grows.
- **Pick the structure for what you do most.** Many lookups: a set or a map. Both ends: a deque. The smallest next: a heap. Always in order: a tree.
- **Database and network calls are the most expensive line of all.** Asking for a list and then for each item's details is one call plus n more. Ask for all of them at once.
- **Check when you're not sure.** Good documentation states the cost, and it's often a sentence you skipped.

The table for your language is further down.
