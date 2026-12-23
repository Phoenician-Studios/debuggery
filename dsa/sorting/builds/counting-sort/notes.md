When there are only a few possible values, you don't need to compare anything. Count how often each one appears, then write each value out that many times.

It's the fastest of the three for star ratings, ages or exam marks. It's a bad idea for prices or ids: with values up to a billion, you'd need a billion counters for a handful of items.

Numbers that are equal look the same, so counting them is enough. To sort whole items by a number, keep a list of items for each value in place of a count, and add them in the order they arrive.
