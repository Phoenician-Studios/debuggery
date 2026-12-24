## Explain it

Answer out loud before you open the points: **how does Dijkstra's algorithm work, and when does it give a wrong answer?**

<details>
<summary>What a good answer covers</summary>

- Start with a distance of 0 for the start and infinity for the rest.
- Again and again, settle the nearest place that isn't settled, and see whether its roads shorten the way to its neighbors.
- With a heap to find the nearest, that's O((V + E) log V).
- A settled place is never looked at again. That's only right if no cost is negative, because a later road could make it cheaper.
- With negative costs, use Bellman-Ford, which is O(V × E). It also notices a loop that keeps getting cheaper.
- If every step costs the same, breadth-first search is enough.

</details>
