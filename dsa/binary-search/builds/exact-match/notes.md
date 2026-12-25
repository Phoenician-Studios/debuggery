In this version, `low` and `high` are both positions that could still hold the answer. The loop runs as long as there's at least one such position, so its condition is `low <= high`.

The middle has been checked, so it's left out of the next range: `middle + 1` or `middle - 1`. When `low` is larger than `high`, there's nothing left, and the item isn't in the list.

If the list contains the same item several times, you get one of them, and you can't choose which. The next build can.
