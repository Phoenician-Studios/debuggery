Search outwards in rings: everything one stop away, then two stops, then three. This is breadth-first search. Because nearer stations are always reached before farther ones, the first route you find to a station is one of the shortest.

`cameFrom` does two jobs. It marks a station as reached, so circles on the map don't send you round forever, and it remembers the way back. The solution also uses it as the queue: looping over a Map visits keys that are added during the loop, in the order they were added. A plain array with an index works just as well if that feels too clever.

Going deep first also finds _a_ route, and that's the usual mistake here. If the connections had different travel times, counting stops wouldn't be enough either, and you'd reach for Dijkstra's algorithm.
