## Explain it

Answer out loud before you open the points: **would you store a graph as an adjacency list or as a matrix?**

<details>
<summary>What a good answer covers</summary>

- An adjacency list stores the neighbors of each node. It takes O(V + E) memory, where V is the number of nodes (vertices) and E the number of edges. That suits sparse graphs, and most graphs are sparse.
- A matrix has a cell for every pair, so it takes O(V²) memory. With 10,000 nodes, that's 100 million cells.
- A matrix answers "are these two connected?" in O(1). A list has to be searched, unless you store the neighbors in a set.
- To go through the neighbors of a node, you read only those in a list, and a whole row in a matrix.
- So use a list by default, and a matrix for a small graph where most pairs are connected.

</details>
