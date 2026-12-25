Both functions reverse a list. The first one builds a new list, so it needs room for n more items, which is O(n) space. The second one swaps the items inside the list. It needs room for one item, however long the list is, so it's O(1) space. This is called working **in place**.

Working in place saves memory, and the original order is gone. If another part of the program still uses the same list, it now sees a different one. So make a copy unless the data is large and nobody else needs it.
