Two loops look at every square. A wet one that hasn't been seen starts a new puddle, and then the inner loop spreads out from it and marks everything it can reach. That's called a flood fill. It's a graph search in disguise: squares are the points, and touching sides are the connections.

The order of visiting doesn't matter here, so `pop()` from a plain list is enough. Mark a square when you add it to the list, not when you take it out. Otherwise several neighbours add the same one, and the list grows far larger than the floor.

A function that calls itself for each neighbour is shorter, and works in every small test. On a flooded floor it goes tens of thousands of calls deep and ends with "Maximum call stack size exceeded".
