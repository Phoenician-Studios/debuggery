## Explain it

Answer out loud before you open the points: **how do you find the path with the fewest steps in a graph, and what does it cost?**

<details>
<summary>What a good answer covers</summary>

- Use breadth-first search. A queue makes it visit in rings, so the first time it reaches a node is by a path with the fewest steps.
- Mark a node as seen when it joins the queue, or a graph with a loop fills the queue with repeats.
- Store the previous node for each one, and walk back from the goal to get the path.
- It takes O(V + E) time and O(V) memory.
- Depth-first search costs the same and finds a path too, but it can be a long way round.
- It only works when every step counts the same. With different costs, use Dijkstra's algorithm.

</details>
