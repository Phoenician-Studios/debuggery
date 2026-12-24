This is a binary search, in the form you need most often: not "is it in there?" but "where's the first one that's big enough?"

`low` and `high` mark where the answer can still be. If the departure in the middle is too early, so is everything before it, and the answer is further on. Otherwise the middle one might be the answer itself, so it stays in: `high = middle`, not `middle - 1`. When the two meet, there's one place left.

Starting `high` at the length and not at the last index is what makes "nothing left" work without a special case. `departures[departures.length]` is `undefined`, which is just what the brief asks for.

Binary search has a bad name for being off by one. It helps to write down the promise first, "the answer is between `low` and `high`, both included", and check every line against it.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what if the timetable weren't sorted?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(log n), where n is the number of departures. Every step halves the range, so a million of them take about 20 steps.
- **Space:** O(1). There are three numbers, however long the list is.
- **The follow-up:** Then you have to look at every departure, which is O(n). Sorting first costs O(n log n), so it only pays off if you search the same timetable many times.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
