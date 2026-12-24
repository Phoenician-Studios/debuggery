> A **shortest path algorithm** finds the cheapest route between two nodes of a graph whose edges have different costs. Dijkstra's algorithm and Bellman-Ford are the best known.

When every step costs the same, a breadth-first search is enough. Once roads have lengths, tickets have prices or connections have delays, a route with more steps can be cheaper. Both algorithms keep the best distance known so far for every place, and improve it whenever they find a better way.

## When to reach for it

- The question says cheapest, fastest or shortest, and the steps have different costs.
- **Dijkstra** is the default. Costs have to be zero or more, which is true for distances, times and prices.
- **Bellman-Ford** is for costs that can be negative, like a discount or a battery that charges going downhill.
- If all costs are equal, use a breadth-first search. It's simpler and faster.

## What matters most

- **Dijkstra is right because of the order.** Take the nearest place that isn't settled. Any other way to it would pass through somewhere at least as far away, so it can't be shorter. A negative cost breaks that argument.
- **Improving a distance is the same step everywhere.** Is the way through here shorter than the best one known? If so, write it down, and write down where you came from.
- **Start at infinity.** Every distance except the start's is "not reached yet". Places that still have it at the end can't be reached.
- **Skip old entries when you use a heap.** You usually can't change a distance inside a heap, so you add the place again. When an entry comes out with a longer distance than the best one known, ignore it.
- **Stop early if you only want one place.** You may stop when the goal is settled. When it first turns up, a shorter way may still come.
