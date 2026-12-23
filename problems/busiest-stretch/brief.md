A library counts visitors at the door and wants to know when to put on more staff. Write `busiestStretch`, which takes the time of each visit, in minutes since opening, and returns the most visits in any stretch of `minutes`.

- A stretch can start at any time, not only on the hour.
- It covers the first minute and stops just before the last. With 60 minutes, a stretch from 10 has room for a visit at 69 but not at 70.
- There are two doors, so the visits aren't in order. Leave the list you were given as it is.

```ts
busiestStretch([5, 50, 70, 65, 200], 60); // 3: the visits at 50, 65 and 70
```
