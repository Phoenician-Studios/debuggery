`sort` changes the list it's called on, so the solution sorts a copy, `new ArrayList<>(meetings)`.

`Comparator.comparingInt` compares the starts. The older way, `(a, b) -> a.start() - b.start()`, overflows if the two numbers are too far apart, such as a large positive and a large negative one, and the order is wrong then.

The fields of a record are final, so a meeting can be a block without being copied. When the end of a block moves, a new `TimeRange` takes its place.
