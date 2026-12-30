`Counter` has a `most_common(limit)`, but that isn't enough here. It returns tags with equal counts in the order they were first seen, and they have to be in alphabetical order.

The sort key is a tuple, and Python compares tuples item by item. The count is negative, so the highest comes first while the names still go from A to Z.

Python compares strings by the codes of their characters. In that order, all the uppercase letters come before the lowercase ones, and letters with an accent come after `z`. That's why the key uses `casefold` and removes the accents. The normal form `NFD` splits `é` into an `e` and an accent, which can then be left out. This works for most tags, but the exact alphabetical order depends on the language. The package PyICU has the rules for each one.
