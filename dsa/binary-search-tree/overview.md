> A **binary search tree** is a tree where every node has up to two children, everything in its left subtree is smaller than the node, and everything in its right subtree is larger.

A subtree is a child together with everything below it. To find a value, you compare it with the node you're at and go left or right. If the tree is balanced, each comparison rules out about half of what's left.

A sorted array can be searched just as fast, but adding a value to it moves everything that comes after. A hash map adds values quickly, but it doesn't keep them in order. A search tree does both, and that's why sorted maps and the indexes of databases are built on search trees. A database index is usually a B-tree, whose nodes have many children instead of two.

## What matters most

- **The shape decides the speed.** A tree with a million values can have 20 levels or a million. If you add values that are already sorted to a plain tree, you get the second kind: every node has a single child, and searching it is as slow as searching a linked list.
- **The rule is about whole subtrees.** To check whether a tree is a search tree, it isn't enough to compare each node with its two children. A value deep in the left subtree still has to be smaller than the root. Pass the allowed range down as you go, and narrow it at every node.
- **An in-order traversal gives you the values sorted.** It visits the left subtree, then the node, then the right subtree. To find the third smallest value, stop the traversal at the third one.
- **A node with two children can't simply be removed.** Replace its value with the next larger one, called its in-order successor, which is the leftmost value in its right subtree, and then remove that node instead. It has at most one child, so that's easy.
- **Choose a search tree when you need the neighbors of a value.** "The first booking after 3 pm" takes O(log n) in a balanced tree. "Everything between 10 and 20" is a range query, which takes that plus one step for each value it finds. A hash map would have to look at every key.
