Number the nodes, then make a square grid with a row and a column for each. The cell at row `a`, column `b` says whether they're connected. This is called an adjacency matrix.

When roads go both ways, the grid is the same on both sides of the diagonal. If roads have lengths, store the length in the cell and pick a value that means "no road". Zero is a poor choice if a length can be zero.

It suits small graphs where most pairs are connected. With 10,000 nodes the grid has 100 million cells, even if there are only a few roads.
