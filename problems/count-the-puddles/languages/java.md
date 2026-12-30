Two records are equal if their components are, so a `HashSet` finds a `Square` with the same row and column. With a normal class, that only works if you write `equals` and `hashCode` yourself.

`add` returns `false` if the set already contains the square. So one call checks whether a square has been seen, and marks it.
