A library counts visitors at the door and wants to know when it needs more staff. Implement `busiestStretch`, which finds the most visits in any stretch of a certain length.

- **Input:** `visits`, the time of each visit in minutes since opening, and `minutes`, the length of the stretch. There are two doors, so the visits aren't in order.
- **Output:** the number of visits in the busiest stretch, or 0 if there were no visits.
- A stretch can start at any minute, and not only on the hour. A stretch of 60 minutes that starts at 10 includes a visit at 69, but not one at 70.
- Don't change the list that you're given.

```ts
busiestStretch([5, 50, 70, 65, 200], 60); // 3
```

The visits at 50, 65 and 70 fit into one stretch. A stretch that starts at 5 ends before 65.

**Constraints:** There are up to 20,000 visits, and your solution has half a second for a list of that length. The library is open for 12 hours, so all times are whole numbers from 0 to 719. `minutes` is at least 1.
