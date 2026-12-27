Reading a position past the end of a list raises an `IndexError`, so the last line checks for it first.

The standard library has this search too. `bisect.bisect_left(departures, minute)` returns the lower bound as a position in the list.
