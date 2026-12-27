An efficient solution sorts the visits and then uses the **sliding window** technique. A window is a contiguous range of elements in a sequence, such as an array, a string or a stream. It slides along the sequence as elements are added at the end and removed from the start. Its size can be fixed, or it can change, as it does here. In this solution, the window contains visits that all fit into one stretch.

The algorithm sorts a copy of the list, so that the visits of a stretch are next to each other, and then goes through the copy once. For each visit, it does the following:

1. Add the visit to the end of the window.
2. While the visit at the start of the window is too early for a stretch that includes the new one, move the start forward by one.
3. If the window now has more visits than the largest one so far, store their number.

A stretch of 60 minutes that starts at 5 ends before 65. So a visit is too early if it's 60 minutes or more before the new one.

The window itself isn't stored. The algorithm only keeps the positions of its start and its end in the sorted list, and calculates the number of visits from them.

| Visit | Removed    | Window     | Largest |
| ----- | ---------- | ---------- | ------- |
| 5     |            | 5          | 1       |
| 50    |            | 5, 50      | 2       |
| 65    | 5          | 50, 65     | 2       |
| 70    |            | 50, 65, 70 | 3       |
| 200   | 50, 65, 70 | 200        | 3       |

**Why it's faster than brute force:** The brute-force solution goes through the whole list again for each visit, to count the visits in the stretch that starts with it. That takes O(n²) time. Here, the sort takes O(n log n) time. The window takes only O(n), because each visit is added once and removed at most once, so the algorithm takes O(n log n) time in total.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **all the times are whole minutes of one day. Could you do it without sorting?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n log n), where n is the number of visits. That's the sorting. After it, both ends of the window only move forward, so together they take at most 2n steps.
- **Space:** O(n) for the sorted copy. The result is one number.
- **The follow-up:** Yes. Count the visits for each minute in an array, and then move a window with the length of the stretch over these counts. With d minutes in the day, that takes O(n + d) time and O(d) space. It only works because the times come from a small range of whole numbers.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
