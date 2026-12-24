Search outwards in rings: everything one stop away, then two stops, then three. This is breadth-first search. Because nearer stations are always reached before farther ones, the first route you find to a station is one of the shortest.

`cameFrom` does two jobs. It marks a station as reached, so a cycle in the map doesn't send you round forever, and it remembers the way back. The solution also uses it as the queue: looping over a Map visits keys that are added during the loop, in the order they were added. A plain array with an index works just as well if that feels too clever.

Going deep first also finds _a_ route, and that's the usual mistake here. If the connections had different travel times, counting stops wouldn't be enough either, and you'd reach for Dijkstra's algorithm.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **how could you make it visit fewer stations on a huge map?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(V + E) on average, for V stations and E connections. Each connection is stored in both directions, and each station is visited at most once.
- **Space:** O(V + E). The lists of neighbors take most of it. The search only adds O(V) for `cameFrom`, and the result is at most V stations.
- **The follow-up:** Search from both ends, one ring at a time in turn, and stop when the two meet. This is called bidirectional search. The worst case is the same, but two small circles usually cover far fewer stations than a large one.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
