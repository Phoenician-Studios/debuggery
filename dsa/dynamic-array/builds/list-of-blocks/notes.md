Instead of moving to a larger block, this version adds another block of the same size. Item `i` is in block `i / size`, rounded down, at slot `i % size`. Reading an item now takes two steps, which is still O(1).

The items never move when the array grows, so no add has to copy all of them. The outer list of blocks does have to grow, but it holds only one entry for each block, so there's far less to copy.

In exchange, the items are no longer in one stretch of memory. Real implementations use larger blocks, often with 64 slots or more, so that most neighbors still are. The blocks here have four slots so that ten items already need three of them.
