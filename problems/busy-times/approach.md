Sorting by start does most of the work. Once the meetings are in order, each one either touches the block you're building or starts a new one, so a single pass is enough.

The end of a joined block is the later of the two ends. Taking the newer meeting's end looks right until a half-hour call sits inside a three-hour workshop.

`toSorted` leaves the caller's array alone, and spreading each meeting into a new object means that stretching a block can't change the meeting it started from.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what changes if the meetings are already sorted by start?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n log n), where n is the number of meetings. That's the sorting. The pass after it is O(n).
- **Space:** O(n) for the sorted copy, even without counting the result, which can hold n blocks as well.
- **The follow-up:** The pass is all that's left, so the time is O(n), and the extra space beside the result is O(1).

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
