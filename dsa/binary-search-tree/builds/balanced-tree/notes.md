This is an AVL tree, named after the two people who came up with it. Every node remembers its height, and the two sides of a node may differ by one level at most. When an add breaks that rule, a rotation fixes it.

A rotation lifts a child into its parent's place. In a right rotation the left child goes up, the parent becomes its right child, and the middle part changes hands. The order of the values stays exactly the same, and only a few links change.

When the new value went to the inside, as in the right side of a left child, rotate the child first and then the parent.

Adding 1 to 7 in order now gives a tree of three levels. In an interview you'll rarely have to write this from memory. Knowing why it's there, and being able to draw one rotation, is usually enough. Sorted maps in standard libraries often use a red-black tree, which balances less strictly and rotates less.
