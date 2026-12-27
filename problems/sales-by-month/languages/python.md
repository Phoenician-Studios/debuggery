A dictionary keeps its keys in the order in which they were added, so the rows come out in the right order.

`defaultdict(Counter)` creates an empty `Counter` the first time that a product comes up. A `Counter` returns 0 for a key that it doesn't have, so neither the sums nor the table needs a default value.
