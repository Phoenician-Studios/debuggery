Here every operation is the same one: merge two trees. Adding merges in a tree with one node. Taking the smallest removes the top and merges its two children.

To merge, the smaller top wins and stays. The other tree is merged into the winner's right side, and then the winner swaps its two sides. That swap is what stops the tree from growing long on one side. It doesn't guarantee balance after each step, but spread over many operations the cost is O(log n), which is called [amortized](/#/big-o/average-and-worst). This is called a skew heap.

It's a tiny amount of code, and joining two heaps is quick, which the array version can't do. The array is still the better default. It needs no links and stays in one block of memory.
