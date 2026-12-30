**O(n²)**, quadratic time, compares every item with every other one. A few thousand items are no problem. The danger is that it's just as fast as everything else in a test with fifty items, and then a customer arrives with a hundred thousand.

**O(2ⁿ)**, exponential time, tries every combination of the items, which means every subset. Each item can be in or out, so one more item doubles the work. The function in this example makes both choices for every item, and counts the combinations.

With 5 items, the two take about the same number of steps. With 20, there are 400 pairs and a million combinations. With 60, a computer that checks a billion combinations a second needs more than 36 years.
