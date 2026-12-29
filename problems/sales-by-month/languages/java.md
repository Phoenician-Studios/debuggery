A `LinkedHashMap` keeps its keys in the order in which they were added, so the rows come out in the right order. A `HashMap` doesn't promise any order. That's fine for the sums of a product, because each row reads them in the order of the sorted months.

`merge` stores the amount if the month has no sum yet, and otherwise adds it to the sum.

The amounts are `long`. An `int` only goes up to 2,147,483,647, which is about $21 million in cents. A larger sum would **overflow**: Java keeps only the lowest 32 bits of the result, so the number is wrong, and there is no error.
