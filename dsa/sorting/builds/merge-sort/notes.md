Split the list in half, sort each half in the same way, and merge the two sorted halves. A list with one item is already sorted, so that's where the splitting ends. This approach, solving the parts and then combining their answers, is called **divide and conquer**.

The merge does the real work. It looks at the first item that's left in each half, takes the smaller one, and repeats that. If the two are equal, it takes the one from the left half, and that's what makes the sort stable. With `<` instead of `<=`, Cy could come out before Ana, although both orders take 20 minutes and Ana's came first.

There are about log n levels of splitting, and each level merges all n items. So merge sort takes O(n log n), whatever order the list is in at the start.
