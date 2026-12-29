Reading an index past the end of a list raises an `IndexError`, so the last line checks for it first.

The standard library has this search too. `bisect.bisect_left(departures, minute)` returns the index of the lower bound.
