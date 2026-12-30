`low + (high - low) / 2` is the middle of the range. `(low + high) / 2` looks simpler, but in a list with more than a billion items, `low + high` can be too large for an `int`. It overflows to a negative number, and the search fails.

The standard library has this search too. `Collections.binarySearch(departures, minute)` returns the index of the minute. If the minute isn't in the list, the result is negative, and `-result - 1` is the index of the lower bound. If the list contains the minute more than once, it doesn't promise which one it finds.
