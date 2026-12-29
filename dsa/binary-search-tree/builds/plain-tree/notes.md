To add a value, walk down until there's an empty place. Each function here calls itself on one side and stores what it gets back, so the link in the parent is always updated, and the root needs no special case.

Removing a value has three cases. A node without children goes away. If there's one child, it takes the node's place. If there are two, the node gets the smallest value of its right subtree, and that value is then removed from there.

To read the values in order, every call adds to the same list. If each call returned a list of its own instead, the values would be copied again at every level, and in a deep tree that turns O(n) into O(n²).

For the last line of the output, the code adds 1 to 7 in order. The tree ends up seven levels deep, because every new value goes to the right of the one before.
