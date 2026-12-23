**After each other: add.** Two passes over the list are n + n steps, which is O(n).

**Inside each other: multiply.** For each of n items, do n things. That's O(n²).

Starting the inner loop at the next item, to skip pairs you've seen, saves about half. It's still O(n²), because half of n² grows just as fast.

What counts is how often the inner line runs. Two nested loops aren't always O(n²): if the inner one always runs 7 times, for the days of the week, it's O(n).
