This version keeps a map from each node to the list of its neighbors. That's called an **adjacency list**, and it's what people usually mean when they say "build the graph".

The roads here go both ways, so `connect` adds to two lists. For a directed graph, leave out the second line.

Every node gets a list, even if it stays empty. Otherwise a town without roads, such as Elm, wouldn't be part of the graph at all. If you often ask whether two nodes share an edge, use sets instead of lists. A set answers that in O(1) on average, and the same road can't be added twice.
