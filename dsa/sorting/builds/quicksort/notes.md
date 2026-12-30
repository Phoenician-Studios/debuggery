Choose one item, called the pivot. Move everything that's smaller to its left and everything that's larger to its right, which is called partitioning. The pivot is now where it belongs, so do the same with each of the two sides.

This version makes three groups: smaller, equal and larger. That's known as three-way partitioning. The equal items are already in their final place. With only two groups, a list in which every value is the same would be a slow case.

The pivot is chosen at random. If you always took the first item, a list that's already sorted would put everything on one side each time, which is O(n²). That happens in practice, because a lot of data arrives sorted.

When a larger item is swapped to the end, `i` stays where it is. The item that comes back in the swap hasn't been compared yet.
