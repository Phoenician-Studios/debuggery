O(1) is the same work whatever the size: reading an item by its position, or looking up a key in a hash map.

O(log n) goes up by one step each time the input doubles. You get it when every step throws away half of what's left, as in a binary search or a balanced tree. The function counts how often you can halve a number before you're down to 1.

Going from a thousand to a million costs 10 more steps. For most purposes you can treat O(log n) as free. The lesson on [logarithms](/#/lessons/math-logarithms) shows where the number comes from.
