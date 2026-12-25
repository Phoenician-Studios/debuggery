**O(1)** takes the same work for every size. Reading an item by its position and looking up a key in a hash map are both O(1).

**O(log n)** takes one more step each time the input doubles. You get it when every step rules out half of what's left, as in a binary search or a balanced tree. The function in this example counts how often you can halve a number until you reach 1.

A million items need only 10 steps more than a thousand, so for most purposes O(log n) is as good as free. The lesson on [logarithms](/#/lessons/math-logarithms) shows where these numbers come from.
