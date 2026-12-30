`subList(start, end)` throws an `IndexOutOfBoundsException` when `end` is past the end of the list, so `Math.min` limits it for the last batch.

It also returns a view of the original list and not a copy. If somebody changed that list later, the batches would change too. `new ArrayList<>(...)` makes each batch a list of its own.

An `int` can't hold 2.5, so only a size below 1 needs a check.

Since Java 24, a stream can do this with `items.stream().gather(Gatherers.windowFixed(size)).toList()`.
