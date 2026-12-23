Fill the tree level by level with no gaps, and you can keep it in an array without any links. The children of position `i` are at `2i + 1` and `2i + 2`, and its parent is at `(i - 1) / 2`, rounded down.

To add, put the item at the end and swap it with its parent while it's smaller. To take the smallest, move the last item to the top and swap it down, always with the smaller of its two children. If you swap with the larger one, you put it above its smaller sibling and break the rule.

To turn an array into a heap, sift down every position that has children, starting from the last. Half the items are at the bottom and don't move at all, and that's why the total is O(n).
