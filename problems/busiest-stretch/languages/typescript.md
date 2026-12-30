`toSorted` and `sort` need the function `(a, b) => a - b` to sort numbers. Without it, they compare the numbers as strings, and 100 comes before 20.
