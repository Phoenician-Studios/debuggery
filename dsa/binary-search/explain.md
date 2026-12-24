## Explain it

Answer out loud before you open the points: **what has to be true before you can use binary search, and what usually goes wrong?**

<details>
<summary>What a good answer covers</summary>

- The list is sorted. More generally, there's a yes-or-no question whose answer changes only once.
- Each step throws away half of what's left, so it takes O(log n) steps. That's about 20 for a million items.
- Decide whether `high` is the last candidate or one past it. Mixing the two is the usual bug.
- Every step has to make the range smaller, or the loop never ends. Test with two items.
- With repeated items, a plain search finds any one of them. Look for the first that fits instead.
- If the list isn't sorted, sorting costs O(n log n). For a single search, going through it is cheaper.

</details>
