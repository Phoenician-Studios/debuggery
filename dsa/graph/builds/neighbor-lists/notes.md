Keep a map from each node to the list of nodes next to it. This is called an adjacency list, and it's what people mean by default when they say "build the graph".

The roads here go both ways, so `connect` adds to two lists. For a one-way graph, leave out the second line.

Give every node a list, even an empty one. Otherwise a town with no roads doesn't exist as far as the graph knows. If you often ask whether two nodes are connected, use sets in place of lists. That also stops the same road from being added twice.
