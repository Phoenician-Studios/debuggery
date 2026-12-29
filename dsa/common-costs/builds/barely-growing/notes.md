**O(1)**, constant time, takes the same work for every size. Reading an item of an array by its index is O(1), and so is looking up a key in a hash map, on average.

**O(log n)**, logarithmic time, takes one more step each time the input doubles. You get it when every step rules out half of what's left, as in a binary search or a balanced tree. The function in this example counts how often you can halve a number until you reach 1.

A million items need only 10 steps more than a thousand, so for most purposes O(log n) is as good as free. The lesson on [logarithms](/lessons/math-logarithms) shows where these numbers come from.
