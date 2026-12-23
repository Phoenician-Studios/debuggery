Adding walks down until it finds an empty place. Every method here calls itself on one side and puts back what it gets, so the link from the parent is updated without any special cases for the root.

Removing has three cases. With no children the node goes away. With one child, that child takes its place. With two, copy in the smallest value from the right side, then remove that value from the right side.

Reading the values in order passes one list along, and each node adds itself to it. If every call returned a list of its own instead, the same values would be copied again at each level. In a deep tree that makes O(n) into O(n²).

The last line adds 1 to 7 in order. The tree ends up seven levels deep, because every new value goes to the right of the one before.
