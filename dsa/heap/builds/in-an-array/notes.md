If you fill a tree level by level without gaps, you can store it in an array and don't need any links. The children of position `i` are at `2i + 1` and `2i + 2`, and its parent is at `(i - 1) / 2`, rounded down.

To add an item, put it at the end and swap it with its parent as long as it's the smaller one. To take the smallest item, move the last item to the top and swap it downwards, always with the smaller of its two children. If you swapped it with the larger one, that one would end up above its smaller sibling, which breaks the rule.

To turn an array into a heap, move every item that has children down to its place, beginning with the last of them. Half of the items are at the bottom and don't move at all, and most of the others only move a level or two. That's why the total is O(n), and not O(n log n) as it is when you add them one by one.
