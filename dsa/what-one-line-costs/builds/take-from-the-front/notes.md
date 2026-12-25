This example adds up 100 prices in two ways. The first one takes the first price, cuts it off, and goes on with the rest of the list. Cutting copies everything that's left: 99 prices, then 98, then 97. In total, that's 4,950 copies, so the loop is O(n²).

The second one leaves the list alone and moves a position forward. That's one step for each price, and nothing is copied.

Whenever a loop makes its input a little shorter in each round, find out what the cutting costs.
