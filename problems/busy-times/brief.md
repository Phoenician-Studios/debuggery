A booking page shows when someone is busy without saying why. Write `busyTimes`, which joins overlapping meetings into single blocks and returns them in order.

- Times are minutes since midnight, so 9:30 is 570.
- Meetings that touch, such as 9:00 to 10:00 and 10:00 to 11:00, become one block.
- The meetings can arrive in any order.
- Leave the meetings you were given as they were.

```ts
busyTimes([
  { start: 600, end: 660 },
  { start: 540, end: 615 },
  { start: 780, end: 810 },
]); // [{ start: 540, end: 660 }, { start: 780, end: 810 }]
```
