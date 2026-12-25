**One after the other: add.** Two passes over the list take n + n steps, which is O(n).

**One inside the other: multiply.** If you do n things for each of n items, that's O(n²).

The third loop starts at the next item, so that it doesn't look at the same pair twice. That saves about half of the steps, and it's still O(n²), because half of n² grows just as fast.

The last one shows why you can't only count the loops. Its inner loop always runs 7 times, once for each day of the week, however many items there are. That makes 7n steps, which is O(n).
