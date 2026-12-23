O(n) looks at everything a fixed number of times. If you have to read the whole input, you can't do better.

O(n log n) is the cost of a good sort. Split the list in half until the pieces have one item, and every level of splitting costs one pass over all n items. There are log n levels. The function follows that shape and adds up the passes.

It's a little more than O(n), and it stays that way: 10 times as much at a thousand items, 20 times at a million. "Sort it first" is nearly always affordable.
