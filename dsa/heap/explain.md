## Explain it

Answer out loud before you open the points: **how would you find the ten largest of a million numbers?**

<details>
<summary>What a good answer covers</summary>

- Keep a min-heap with ten numbers. The smallest of the best ten is on top.
- For each new number, compare it with the top. If it's larger, take the top out and add the new one.
- That's O(n log k) time for the k largest, and O(k) memory, so the numbers can come in one at a time.
- Sorting everything is O(n log n) and needs all of them at once. With a small list, or when k is close to n, just sort.
- A heap isn't sorted. Only the top is in a known place, so finding any other item is O(n).

</details>
