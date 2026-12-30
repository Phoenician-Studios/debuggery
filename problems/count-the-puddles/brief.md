A warehouse has sensors in its floor that detect water. Implement `countPuddles`, which finds out how many separate puddles there are.

- **Input:** `floor`, a list of rows. Each row is a string with `~` for a wet square and `.` for a dry one.
- **Output:** the number of puddles.
- Wet squares belong to the same puddle if they touch at a side. Touching at a corner isn't enough.

```ts
countPuddles(['~~..', '~..~', '...~']); // 2
```

One puddle has three squares at the top left, and the other has two at the right.

**Constraints:** The floor has up to 100,000 squares, and a burst pipe can put all of them under water. All rows are equally long, and the floor can be empty.
