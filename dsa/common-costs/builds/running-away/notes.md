O(n²) compares everything with everything. It's fine for a few thousand items. The trouble is that it also looks fine in a test with fifty, and then a customer arrives with a hundred thousand.

O(2ⁿ) tries every combination. Each item can be in or out, so one more item doubles the work. The function counts them by making both choices for every item.

At 5 items the two look alike. At 20 there are 400 pairs and a million combinations. At 60, no computer will finish.
