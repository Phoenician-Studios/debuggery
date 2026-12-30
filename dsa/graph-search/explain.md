## Explain it

Answer out loud before you open the points: **how do you find the path with the fewest steps in a graph, and what does it cost?**

<details>
<summary>What a good answer covers</summary>

- Use a breadth-first search. Because of the queue, it visits the nodes level by level, so it first reaches each one by a path with the fewest steps.
- Mark a node as seen when you add it to the queue. Otherwise the queue fills up with repeats.
- Store the previous node for each one, and walk back from the goal to get the path.
- It takes O(V + E) time and O(V) memory, for V nodes and E edges.
- A depth-first search costs the same and finds a path too, but it can be a long way around.
- This only works when every step costs the same. With different costs, use Dijkstra's algorithm.

</details>
