## Explain it

Answer out loud before you open the points: **how does Dijkstra's algorithm work, and when does it give a wrong answer?**

<details>
<summary>What a good answer covers</summary>

- The start has a distance of 0, and all other places begin at infinity.
- Again and again, settle the nearest place that isn't settled yet, and check whether its roads shorten the way to its neighbors.
- With a heap to find the nearest place, that's O((V + E) log V).
- The distance of a settled place is final. That's only right if no cost is negative, because a later road could make it cheaper.
- With negative costs, use Bellman-Ford, which is O(V × E). It also detects a negative cycle, which is a loop that keeps getting cheaper.
- If every step costs the same, a breadth-first search is enough.

</details>
