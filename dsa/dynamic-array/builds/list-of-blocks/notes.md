Instead of moving to a bigger block, add another block of the same size. Item `i` is in block `i / size`, at slot `i % size`. Two steps instead of one, and still O(1).

Items never move when the array grows, and no single add has to copy all of them. The outer list of blocks does grow, but it holds one entry per block, so there's far less to copy.

You give up having everything in one stretch of memory. Real implementations use bigger blocks to win most of that back, often 64 slots or more. The block size here is 4 so you can see it work.
