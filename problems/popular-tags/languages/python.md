`Counter` has a `most_common(limit)`, but that isn't enough here. It returns tags with equal counts in the order they were first seen, and they have to be in alphabetical order.

The sort key is a tuple, and Python compares tuples item by item. The count is negative, so the highest comes first while the names still go from A to Z. `casefold` is there because Python compares strings by the codes of their characters, where A to Z come before a to z, and `Vue` would come before `css`.
