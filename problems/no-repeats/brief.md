A radio station promises long stretches of music without repeating a song. Write `longestWithoutRepeat`, which takes the songs in the order they were played and returns the length of the longest stretch in a row where no song comes up twice.

A day's list can hold thousands of songs, so avoid comparing every stretch with every other.

```ts
longestWithoutRepeat(['Drift', 'Ember', 'Drift', 'Coast']); // 3: Ember, Drift, Coast
```
