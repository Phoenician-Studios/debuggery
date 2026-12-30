> A **shortest path algorithm** finds the cheapest route between two nodes of a weighted graph, which is one whose edges have costs. Dijkstra's algorithm and the Bellman-Ford algorithm are the best known.

When every step costs the same, a [breadth-first search](/dsa/graph-search) is enough. But roads have lengths, tickets have prices and connections have delays, so a route with more steps can be the cheaper one. Both algorithms store the best distance found so far for every place, and improve it whenever they find a better way.

## When to use which

- **Dijkstra** is the default. The costs have to be zero or more, which is true for distances, times and prices.
- **Bellman-Ford** also works with negative costs, such as a discount, or a battery that charges when the car goes downhill.
- **A breadth-first search** is simpler and faster if all costs are equal.

## What matters most

- **Dijkstra's algorithm always settles the nearest place that isn't settled yet, which makes its distance final.** Any other way there has to leave the settled places somewhere, through a place that isn't settled yet. That place is at least as far away, and the rest of the way can't make the route shorter. With a negative cost it could, so the distance might not be final.
- **Both algorithms improve distances in the same way.** They ask whether the way through this place is shorter than the best one known. If it is, they store the new distance and where it came from. That's called relaxing an edge.
- **All distances except the start's begin at infinity.** That means "not reached yet". Places that still have it at the end can't be reached.
- **With a heap, skip the old entries.** You usually can't change a distance inside a heap, so you add the place again. When an entry comes out whose distance is longer than the best one known, ignore it.
- **If you only need one place, stop when it's settled.** Don't stop when the search first reaches it, because a shorter way may still turn up.
