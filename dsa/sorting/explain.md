## Explain it

Answer out loud before you open the points: **merge sort or quicksort: how do they work, and which would you choose?**

<details>
<summary>What a good answer covers</summary>

- Merge sort splits the list in half, sorts both halves and merges them. It's always O(n log n), and it's stable.
- Quicksort picks a pivot and moves the smaller items to one side and the larger ones to the other. Then it does the same with each side. It's usually O(n log n).
- Quicksort is O(n²) when the pivots are bad, for example the first item of a sorted list. A random pivot makes that very unlikely.
- Merge sort needs O(n) extra memory. Quicksort works inside the list, and that's often faster in practice.
- If equal items have to keep their order, choose merge sort. At work, use the sort of your language, and check whether it's stable.

</details>
