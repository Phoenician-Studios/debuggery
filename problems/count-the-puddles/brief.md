A warehouse has sensors in the floor. Each row of the plan is a string with `~` for a wet square and `.` for a dry one. Write `countPuddles`, which returns how many separate puddles there are.

- Wet squares belong to the same puddle when they touch on a side. Touching at a corner isn't enough.
- All rows are equally long. The plan can be empty.
- A burst pipe can put the whole floor under water, and large floors have 100,000 squares.

```ts
countPuddles(['~~..', '~..~', '...~']); // 2
```
