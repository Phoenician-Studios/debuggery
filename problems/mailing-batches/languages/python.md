A slice stops at the end of the list by itself, so the smaller last batch needs no special case.

`range` raises an error for a step of 0 or 2.5, but not for a negative one. Without the check, a size of -1 would give an empty list and hide the mistake.

Since Python 3.12, `itertools.batched(items, size)` does this for any iterable. It yields one tuple at a time.
