This problem is a version of **Merge Intervals**, a common interview question.

The standard solution sorts the meetings by their start and then merges them in a single pass. **Merging intervals** is the operation of replacing intervals that overlap with one that covers them all. Once they're sorted by start, each one only has to be compared with the last merged interval. In this solution, the intervals are the meetings, and the merged intervals are the blocks.

The algorithm works as follows:

1. Copy the list of meetings, and sort the copy by start.
2. For each meeting, compare its start with the end of the last block. If the meeting starts later, or if there are no blocks yet, add a copy of the meeting as a new block.
3. Otherwise, the meeting overlaps with the last block or touches it. Set the end of the block to the later of the two ends.

Step 3 needs the later end, because a meeting can lie completely inside a block. A call from 560 to 590 can't shorten a block that goes from 540 to 720. The copies keep the original meetings unchanged when the end of a block moves.

| Meeting | Compared with | Blocks           |
| ------- | ------------- | ---------------- |
| 540–615 |               | 540–615          |
| 600–660 | 540–615       | 540–660          |
| 780–810 | 540–660       | 540–660, 780–810 |

**Why it's faster than brute force:** The brute-force solution compares every meeting with every other one, and starts over after each merge, because the larger block can overlap with more meetings. That can take O(n³) time in the worst case. Here, the sort takes O(n log n) time and the pass after it O(n), so the algorithm takes O(n log n) time.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what changes if the meetings are already sorted by start?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n log n), where n is the number of meetings. That's the sorting. The pass after it is O(n).
- **Space:** O(n) for the sorted copy, even without counting the result, which can hold n blocks as well.
- **The follow-up:** The pass is all that's left, so the time is O(n), and the extra space apart from the result is O(1).

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
