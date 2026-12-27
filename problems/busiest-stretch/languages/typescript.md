`toSorted` and `sort` need the function `(a, b) => a - b` to sort numbers. Without it, they compare the numbers as text, and 100 comes before 20.
