If there are only a few possible values, you don't have to compare anything. Count how often each value appears, and then write each one that many times. For n items and k possible values, that takes O(n + k).

For star ratings, ages or exam marks, it's the fastest of the three. For prices or ids, it's a bad choice: with values up to a billion, you'd need a billion counters, even for a handful of items.

Equal numbers can't be told apart, so it's enough to count them. To sort whole objects by a number, keep a list of objects for each value instead of a count, and add them in the order in which they arrive. That also makes the sort stable.
