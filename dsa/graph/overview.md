> A **graph** is a set of nodes and the edges that connect them. It can describe anything that consists of relationships.

Towns and the roads between them form a graph, and so do people and who they follow, or packages and what they depend on. Trees and linked lists are graphs too, with stricter rules about what can be connected to what.

The first difficulty is usually to notice that a problem is about a graph. "Can I get from here to there?", "what has to happen first?" and "which of these belong together?" all are. The answer to the second one has a name: an order in which everything comes after what it depends on is a **topological sort**. It only exists if the graph has no cycle.

## What matters most

- **Remember which nodes you've visited.** A graph can lead back to where you started, so a search that doesn't keep a set of visited nodes can run forever.
- **Find out whether the edges have a direction.** A road usually goes both ways, so it has to be stored at both ends. "Depends on" goes only one way. If you forget one end of a road, some routes are found and others aren't.
- **Find out whether the edges have a weight.** If every step costs the same, a [breadth-first search](/#/dsa/graph-search) finds the shortest path. If the roads have lengths, you need [Dijkstra's algorithm](/#/dsa/shortest-path).
- **Most graphs in practice are sparse.** Only a few of the possible edges exist: a person knows a few hundred others, out of billions. That's why each node usually stores a list of its neighbors. In a dense graph, most of the edges exist.
- **A graph can consist of separate parts.** If you start at one node, you only reach the part that it belongs to. To cover the whole graph, start again from every node that you haven't visited.
- **You don't always have to build it.** On a map made of squares, the neighbors of a square are the ones next to it, so you can calculate them when you need them.
