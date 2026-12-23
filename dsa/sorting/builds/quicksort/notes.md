Pick one item, the pivot. Move everything smaller to its left and everything larger to its right. The pivot is now where it belongs, so do the same with each side.

This version makes three groups: smaller, equal and larger. The equal ones are finished straight away. With two groups, a list full of the same value would hit the slow case.

The pivot is picked at random. If you always take the first item, a list that's already sorted puts everything on one side each time, and that's O(n²). Sorted lists are common, so this isn't a rare problem.

After moving a larger item to the end, `i` stays put. The item that was swapped in hasn't been looked at yet.
