A booking page shows when somebody is busy, but not why. Implement `busyTimes`, which joins meetings that overlap or touch into a single block.

- **Input:** `meetings` in any order, each with a `start` and an `end`. Times are in minutes since midnight, so 9:30 is 570.
- **Output:** the blocks, each with a `start` and an `end`, the earliest first.
- Two meetings touch if one ends at the minute when the other starts, such as 9:00 to 10:00 and 10:00 to 11:00.
- Don't change the meetings that you're given.

```ts
busyTimes([
  { start: 600, end: 660 },
  { start: 540, end: 615 },
  { start: 780, end: 810 },
]); // [{ start: 540, end: 660 }, { start: 780, end: 810 }]
```

The first two meetings overlap between 600 and 615, so they become one block.

**Constraints:** There are up to 1,000 meetings, and each one ends after it starts.
