This version numbers the nodes and makes a square grid with a row and a column for each of them. The cell in row `a` and column `b` says whether the two are connected. That's called an adjacency matrix.

When every road goes both ways, the grid is symmetrical: each road appears once on both sides of the diagonal. If the roads have lengths, store the length in the cell, and choose a value that means "no road". Don't use 0 for that if a length can be 0.

A grid suits small graphs where most pairs are connected. With 10,000 nodes it has 100 million cells, even if there are only a few roads.
