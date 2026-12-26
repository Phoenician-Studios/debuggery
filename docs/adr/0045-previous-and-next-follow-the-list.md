# 0045: Previous and Next follow the list the player came from

Status: Accepted (2026-12-26)

Adds to [0017](0017-a-map-to-explore-and-a-place-to-work.md) and [0022](0022-bug-hunt-as-a-list.md).

## Context

A link to the next bug or Problem only appeared once the current one was solved. Somebody who was stuck, or only looking around, had to go back to the list or the map and find their place again. Nothing led to the one before.

## Decision

Every bug, Problem, incident and code review has the same bar at the top, solved or not: the way back, Previous, the place in the list, and Next. The place, such as "7 of 30", opens the whole list, with what's solved, to go straight to any of them.

- **They follow the list that the way back names.** A bug opened from the Level list goes through that list with its filters. Opened from anywhere else, it goes through its galaxy, in the order of the list beside the map. So somebody practicing Java stays in Java.
- **A filtered list stays as it was when the bug was opened.** With the filter "Not solved", solving a bug takes it out of the list, and Next would otherwise lose its place.
- **They stop at both ends.** The button that leads nowhere is dimmed and keeps its place, so pressing Next again and again never means moving the pointer. Going round from the last to the first would hide that the list is finished.
- **The button after solving stays.** Next at the top is the next one in the list. The button after solving suggests the next one that isn't solved yet. The two are often the same.

Lessons already end with the next one in their Track. Interview practice asks its questions in an order of its own ([0036](0036-interview-practice.md)), so it has no list to follow.

## Consequences

- The bar takes a row above the work, about 3 rem. In return it's in the same place on all four kinds of page, at every width, before and after solving.
- Leaving a bug halfway loses the round, as it always has. Next makes that easier to do by accident. Problems, incidents and code reviews keep what the player did.
- A new kind of thing to solve gets the bar by passing its list to `ListNav`.
