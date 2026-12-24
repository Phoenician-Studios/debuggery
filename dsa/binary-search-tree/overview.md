> A **binary search tree** is a tree where every node has up to two children, everything in its left branch is smaller than the node, and everything in its right branch is larger.

To find a value, compare it with the node you're at and go left or right. If the tree is balanced, each comparison rules out about half of what's left.

A sorted array can be searched just as fast, but adding to it moves items over. A hash map adds quickly, but it has no order. A search tree gives you both order and quick changes, and that's why databases and sorted maps are built on trees.

## What matters most

- **The shape decides the speed.** A tree with a million values can be 20 levels deep or a million. Adding values that are already sorted to a plain tree gives you the second kind, which is a linked list with extra steps.
- **The rule covers whole sides.** A common mistake when checking a tree is to compare each node only with its two children. A value deep on the left still has to be smaller than the root. Pass the allowed range down as you go.
- **In-order gives sorted order.** Visit the left side, the node, then the right side. "Find the third smallest" is that walk, stopped early.
- **Removing a node with two children takes a trick.** Replace its value with the next larger one, which is the leftmost value on its right side, and remove that node instead.
- **Reach for one when you need neighbors.** "The first booking after 3 pm" and "everything between 10 and 20" are easy in a tree and slow in a hash map.
