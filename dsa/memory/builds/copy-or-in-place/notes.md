Both functions reverse a list. The first builds a new one, so it needs room for n more items: O(n) space. The second swaps items inside the list and needs room for one, whatever the length. That's O(1) space, and it's called working in place.

In place saves memory and destroys the original. If another part of the program still holds that list, it has changed under its feet. A copy is the safer default, and in place is for when the data is large and it's yours to change.
