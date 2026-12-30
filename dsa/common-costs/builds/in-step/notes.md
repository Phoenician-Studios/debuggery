**O(n)**, linear time, looks at every item a fixed number of times. If you have to read the whole input, you can't do better than that.

**O(n log n)**, also called linearithmic time, is what a good sort takes. A merge sort, for example, splits the list in half until every piece has one item, and then merges the pieces again. There are log n levels of splitting, and each of them needs one pass over all n items. The function in this example adds up those passes.

With a thousand items, that's 10 times as much work as O(n), and with a million it's 20 times as much. The difference grows so slowly that you can nearly always afford to sort your data first.
