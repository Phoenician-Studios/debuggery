In this version, every operation is a merge of two trees. To add an item, the heap merges with a tree that has a single node. To take the smallest item, it removes the top and merges the two trees that are left.

In a merge, the tree with the smaller top wins and keeps its place. The other tree is merged with the winner's right child, and then the winner swaps its two children. Because of that swap, the tree doesn't keep growing on the same side. A single merge can still be slow, but spread over many operations, each costs O(log n), which is called the [amortized](/big-o/average-and-worst) cost. This structure is known as a **skew heap**.

It takes very little code, and it joins two heaps quickly, which the array can't do. The array is still the better default, because it needs no links and all its items are in one block of memory.
