The solution first collects the wet squares in a set, and then goes through that set. A square outside the floor isn't in it, so it counts as dry without another check. Reading the floor directly needs one, because a negative index counts from the end: `floor[-1]` is the last row, and not a row above the first one.

Two tuples are equal if their items are, so `(0, 1)` can be found in a set.
