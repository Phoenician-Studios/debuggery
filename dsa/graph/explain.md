## Explain it

Answer out loud before you open the points: **would you store a graph as an adjacency list or as a matrix?**

<details>
<summary>What a good answer covers</summary>

- An adjacency list keeps the neighbors of each node. It takes O(V + E) memory and suits sparse graphs, which most real ones are.
- A matrix has a cell for every pair, so it takes O(V²) memory. With 10,000 nodes that's 100 million cells.
- The matrix answers "are these two connected?" in O(1). A list has to be searched, unless you store sets.
- Going through one node's neighbors reads only them in a list, and a whole row in a matrix.
- So use a list by default, and a matrix for a small graph where most pairs are connected.

</details>
