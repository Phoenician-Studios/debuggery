This is an AVL tree, named after its inventors, Adelson-Velsky and Landis. Every node stores its height, and the heights of its two branches may differ by one at most. When a new value breaks that rule, a rotation repairs it.

A rotation moves a child into its parent's place. In a right rotation, the left child goes up, the parent becomes its right child, and the branch between the two moves from the child to the parent. The order of the values stays the same, and only a few links change.

If the new value is on the inside, for example in the right branch of a left child, one rotation isn't enough. Rotate the child first, and then the parent. The last line of the output shows such a case.

Adding 1 to 7 in order now gives you a tree with three levels. You'll rarely have to write this from memory in an interview. It's usually enough to know why rotations are needed and to be able to draw one. The sorted maps in standard libraries often use a red-black tree, which allows a larger difference and has to rotate less often.
