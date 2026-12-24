Split the list in half, sort each half the same way, and merge the two sorted halves. A list with one item is already sorted, and that's where the splitting stops. Solving the parts and combining their answers is called **divide and conquer**.

Merging is where the work happens. Look at the first item left in each half, take the smaller, and repeat. When the items are equal, take the one from the left half. That `<=` is what makes the sort stable. Change it to `<` and Cy could come out before Ana.

There are about log n levels of splitting, and each level merges all n items. That's O(n log n) every time, whatever order the list starts in.
