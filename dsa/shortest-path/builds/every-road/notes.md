The Bellman-Ford algorithm goes through every road, improves the distances where it can, and then does it again. After one round, all the shortest paths with a single road are right. After two rounds, so are the ones with two roads. A shortest path never visits a place twice, so with V places, V - 1 rounds are always enough. If a round changes nothing, it can stop earlier.

The example calculates how much battery an electric car uses. The road from the hill down to the valley charges the battery, so its cost is -4. That makes the way over the hill cheaper than the flat road.

If another round after those still finds something cheaper, there's a loop that you could drive forever and gain each time, called a negative cycle. Then there is no cheapest path, and the function throws an error that says so.
