This problem is a version of **Search Insert Position**, a common interview question.

The optimal solution uses **binary search**, an algorithm that finds a value in a sorted list by comparing it with the middle item and ruling out the half that can't contain it. This solution uses the variant that finds the **lower bound** of a value, which is the first item in a sorted list that isn't smaller than it. Here, that's the first departure that isn't before the given minute.

The algorithm keeps the lowest and the highest index that can still be the result. At the start, the lowest is 0, the first index in the list, and the highest is the one after the last departure, for the case that every departure is too early. As long as the two are different, it does the following:

1. Look at the departure in the middle of the range.
2. If it's too early, so is every departure before it. Set the lowest index to the one after the middle.
3. Otherwise, the middle itself can be the result, and nothing after it can. Set the highest index to the middle.

When the two are the same, only one index is left, and that's the result. If it's the one after the last departure, no departure is late enough.

This is the search for the first departure from minute 31 on, with indexes counted from 0:

| Lowest | Highest | Middle          | Too early?       |
| ------ | ------- | --------------- | ---------------- |
| 0      | 4       | 2, at minute 45 | no               |
| 0      | 2       | 1, at minute 30 | yes              |
| 2      | 2       |                 | the result is 45 |

**Why it's faster than brute force:** The brute-force solution is a **linear search**, an algorithm that looks at the items of a list one by one from the start. That takes O(n) time, so up to a million steps for a million departures. Binary search rules out half of the range with each step, which takes O(log n) time, or about 20 steps for the same list.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what if the timetable weren't sorted?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(log n), where n is the number of departures. Every step halves the range, so a million of them take about 20 steps.
- **Space:** O(1). There are three numbers, however long the list is.
- **The follow-up:** Then you have to look at every departure, which is O(n). Sorting first costs O(n log n), so it only pays off if you search the same timetable many times.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
