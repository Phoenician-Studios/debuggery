> **Union-find**, or a disjoint set, is a data structure that keeps track of which items belong to the same group while groups are being joined.

It has two operations. `union` joins the groups of two items, and `find` tells you which group an item is in. If two items give the same answer, they're in the same group.

You could answer the same question by searching a graph. The difference is when the connections arrive. If you have them all, search once. If they come one at a time and you need an answer after each, searching again every time is slow, and union-find is very fast.

## What matters most

- **Always compare what `find` returns.** Comparing the stored values directly is the classic mistake. Two items can be in the same group and point to different places on the way to its leader.
- **`union` can tell you something.** If the two items were already together, the new connection closes a loop. That's how you spot a cycle in a network, and how Kruskal's algorithm picks the cheapest set of cables.
- **Two small tricks make it fast.** Attach the smaller group to the larger, and shorten paths as you walk them. With both, the amortized cost, which spreads the total over all operations, grows so slowly that it stays below 5 for any input you could store.
- **It only grows.** There's no quick way to take a connection back. If connections disappear, try going through the history backwards, so that removing becomes adding.
- **It doesn't know the route.** It tells you two computers are connected. For the path between them you need a graph search.
