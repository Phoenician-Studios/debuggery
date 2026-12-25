## Explain it

Answer out loud before you open the points: **what has to be true before you can use binary search, and what usually goes wrong?**

<details>
<summary>What a good answer covers</summary>

- The list has to be sorted. More generally, you need a yes-or-no question whose answer changes only once.
- Each step rules out half of what's left, so it takes O(log n) steps. That's about 20 for a million items.
- You have to decide whether `high` is the last candidate or the position after it. Mixing the two is the most common bug.
- Every step has to make the range smaller, or the loop never ends. Test with two items.
- If several items are equal, a plain search finds any one of them. Search for the first one that fits instead.
- If the list isn't sorted, sorting it costs O(n log n). For a single search, going through the list is cheaper.

</details>
