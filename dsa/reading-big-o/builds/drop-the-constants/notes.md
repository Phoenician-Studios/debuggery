There are two ways to do the same job. One needs 50 steps to prepare something and then 3 for each item, which is O(n). The other needs no preparation and takes n × n steps, which is O(n²).

With 5 items, the second one is faster. With 100, it's far behind, and with 1,000, the 50 and the 3 hardly matter in the comparison. That's why Big O can leave the constants out: as the input grows, O(n) always becomes faster than O(n²), whatever they are.

It doesn't tell you when. For short lists, the "worse" algorithm is often the faster one, so the sort functions in most languages use a simple O(n²) loop for short pieces.
