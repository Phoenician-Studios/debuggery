> A **graph** is a set of nodes and the edges that connect them. It describes anything made of relationships.

Towns and roads, people and who they follow, packages and what they depend on. Trees and linked lists are graphs too, with stricter rules about what can connect to what.

The hard part is usually noticing that you have one. "Can I get from here to there", "what has to happen first" and "which of these belong together" are all questions about graphs. The second one has a name: an order in which everything comes after what it depends on is a **topological sort**, and it only exists when the graph has no cycle.

## What matters most

- **Remember where you've been.** Graphs can loop back on themselves. A search that doesn't keep a set of visited nodes can run forever, and that's the most common mistake.
- **Know whether edges have a direction.** A road goes both ways and has to be stored on both sides. "Depends on" goes one way. Forgetting the second side gives a graph that half works.
- **Know whether edges have a weight.** If every step costs the same, breadth-first search finds the shortest path. If roads have lengths, you need Dijkstra's algorithm.
- **Most real graphs are sparse.** Few of the possible edges exist: a person knows a few hundred others, out of billions. The opposite is a dense graph. That's why lists of neighbors are the usual choice.
- **It might be in pieces.** Starting from one node only reaches its own piece. To cover everything, start again from each node you haven't seen.
- **You don't always need to build it.** On a map made of squares, the neighbors are the squares next to you. Work them out when you need them.
