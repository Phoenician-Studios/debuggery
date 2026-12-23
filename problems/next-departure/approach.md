This is a binary search, in the form you need most often: not "is it in there?" but "where's the first one that's big enough?"

`low` and `high` mark where the answer can still be. If the departure in the middle is too early, so is everything before it, and the answer is further on. Otherwise the middle one might be the answer itself, so it stays in: `high = middle`, not `middle - 1`. When the two meet, there's one place left.

Starting `high` at the length and not at the last index is what makes "nothing left" work without a special case. `departures[departures.length]` is `undefined`, which is just what the brief asks for.

Binary search has a bad name for being off by one. It helps to write down the promise first, "the answer is between `low` and `high`, both included", and check every line against it.
