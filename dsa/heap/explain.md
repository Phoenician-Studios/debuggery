## Explain it

Answer out loud before you open the points: **how would you find the ten largest of a million numbers?**

<details>
<summary>What a good answer covers</summary>

- Keep a min-heap with ten numbers. The smallest of the best ten is on top.
- Compare each new number with the top. If it's larger, take the top out and add the new one.
- For the k largest, that's O(n log k) time and O(k) memory, so the numbers can also come in one at a time.
- Sorting everything is O(n log n) and needs all the numbers at once. For a short list, or when k is close to n, sorting is simpler and just as good.
- A heap isn't sorted. Only the top is in a known place, so finding any other item is O(n).

</details>
