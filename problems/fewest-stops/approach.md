This problem asks for the **shortest path in an unweighted graph**, which is a common interview question. A graph is a set of nodes and the edges that connect them, and in an unweighted one, every edge counts the same. Here, the nodes are the stations, and the edges are the connections.

The optimal solution uses **breadth-first search** (BFS), an algorithm that visits a graph in order of distance from the start: everything one edge away, then everything two edges away. The first path that it finds to a node has the fewest edges.

The algorithm works as follows:

1. Create an **adjacency list**, which stores, for each node of a graph, the nodes that it's connected to. Trains run in both directions, so add each connection to both of its stations.
2. Put the first station into a queue. A **queue** is a collection where the first item added is the first one removed, known as FIFO (first in, first out).
3. Take the next station from the queue. If it's the destination, stop the search.
4. Otherwise, add each neighbor that hasn't been reached yet to the queue, and store the current station as the previous one of that neighbor.
5. Repeat steps 3 and 4 until the queue is empty.
6. If the destination hasn't been reached, there's no route. Otherwise, follow the previous stations from the destination back to the start, and reverse them.

A map stores the previous station of every station that has been reached. It also shows which stations have been reached already, so none is added to the queue twice.

| Station | Added to the queue                | Their previous station |
| ------- | --------------------------------- | ---------------------- |
| Harbor  | Market                            | Harbor                 |
| Market  | Museum, Airport                   | Market                 |
| Museum  | none, both neighbors were reached |                        |
| Airport | the destination                   |                        |

The previous station of Airport is Market, and the one of Market is Harbor. In reverse, that's the route.

**Why it's faster than brute force:** The brute-force solution tries every route and keeps the one with the fewest stops. The number of routes can grow exponentially with the number of stations. Breadth-first search visits each station at most once and looks at each connection at most twice, so it takes O(V + E) time on average, for V stations and E connections.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **how could you make it visit fewer stations on a huge map?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(V + E) on average, for V stations and E connections. Each connection is stored in both directions, and each station is visited at most once.
- **Space:** O(V + E). The lists of neighbors take most of it. The search only adds O(V) for the queue and the previous stations, and the result is at most V stations.
- **The follow-up:** Search from both ends, one level at a time in turn, and stop when the two meet. This is called bidirectional search. The worst case is the same, but two small circles usually cover far fewer stations than a large one.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
