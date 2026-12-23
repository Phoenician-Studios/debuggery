Here `low` and `high` are both positions that could still hold the answer. The loop runs while there's at least one left, so the condition is `low <= high`.

You've checked the middle, so leave it out of the next range: `middle + 1` or `middle - 1`. When `low` passes `high`, nothing is left and the item isn't there.

If the list holds the same item several times, you'll get one of them and can't choose which.
