A radio station promises long stretches of music without repeating a song, and wants to know its record. Implement `longestWithoutRepeat`, which finds the longest stretch of consecutive songs in which no title appears twice.

- **Input:** `songs`, the titles in the order they were played.
- **Output:** the number of songs in that stretch, or 0 if there are no songs.

```ts
longestWithoutRepeat(['Drift', 'Ember', 'Drift', 'Coast']); // 3
```

The longest stretch is `Ember`, `Drift`, `Coast`. It can't include the first song, because `Drift` would then appear twice.

**Constraints:** There are up to 10,000 songs, and your solution has half a second for a list of that length.
