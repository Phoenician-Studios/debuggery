A tuple is immutable, so `+=` creates a new one and assigns it to `_entries`. With a list, `+=` would change the list itself, and a listener that's added during an announcement would already get that one.

`is not` compares the objects themselves. `!=` would treat two entries with the same function as equal, and `stop` would remove both.
