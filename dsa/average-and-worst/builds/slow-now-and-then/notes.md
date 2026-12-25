A dynamic array keeps some free room at the end. When that's used up, it moves all the items to a larger block. So most adds take one step, and now and then one of them takes n. This example adds a thousand items in two ways, and counts how many are copied.

If each new block is twice as large as the last one, 1,023 items are copied in total, which is about one for each add. That's why adding is called **O(1) amortized**. No luck is involved, because the total is the same for any data.

If each new block has room for only one more item, every add copies everything. The total is about half a million, and adding is O(n).

The slow add still happens when you double. If a pause of a few milliseconds is a problem, as it can be in a game, reserve enough room at the start.
