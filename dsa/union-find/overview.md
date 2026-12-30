> **Union-find**, also called a disjoint-set data structure, keeps track of which items belong to the same group while groups are being joined.

It has two operations. `union` joins the groups of two items, and `find` tells you which group an item is in. If it returns the same result for two items, they're in the same group. Every item is in exactly one group, which is what disjoint means.

You could also find that out by searching a graph. The choice depends on when the connections arrive. If you have all of them at the start, a single search is enough. If they arrive one at a time and you need an answer after each of them, you'd have to search again every time. Union-find only does a few steps.

## What matters most

- **Always compare what `find` returns.** The stored values can be different for two items in the same group, because they may point to different places on the way to its leader.
- **`union` also detects cycles.** If the two items were already in the same group, the new connection closes a cycle. That's how you find a cycle in an undirected graph, and how Kruskal's algorithm builds a minimum spanning tree, which is the cheapest set of edges that connects every node.
- **Two small changes make it fast.** Attach the smaller group to the larger one, and shorten the paths while you follow them. With both, an operation costs almost O(1) amortized. The exact bound is O(α(n)), where α is the inverse Ackermann function, and α(n) is at most 4 for any number of items that you could store.
- **You can't take a connection back.** Nothing remembers which joins made a group. If you know in advance which connections will disappear, go through them backward, so that each removal becomes a join.
- **It doesn't know the route.** It can tell you that two computers are connected. To find the path between them, you need a [graph search](/dsa/graph-search).
