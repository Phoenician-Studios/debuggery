Once the visits are sorted, the busiest stretch is a run of neighbors. Move `end` along one visit at a time and let `start` catch up whenever the two are `minutes` or more apart. The number of visits between them is the count for that stretch.

You never have to check a stretch that starts between two visits. Sliding it forward to the next visit loses nothing.

Two details decide whether it's right. `sort` needs `(a, b) => a - b`, because by default it compares text. And `>=` in the inner loop is what keeps the far edge out.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what changes if the visits come in already sorted?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n log n), where n is the number of visits. That's the sorting. After it, `start` and `end` only move forward, so together they take at most 2n steps.
- **Space:** O(n) for the sorted copy. The result is one number.
- **The follow-up:** Skip the sort. The time is O(n), and the space is O(1).

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
