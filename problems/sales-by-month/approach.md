The result is a **pivot table**. A pivot table is a table that turns the values of one column into columns of their own and combines the rows behind each cell into one value, such as their sum. Here, the months become the columns.

The solution uses a **nested map**. A map is a collection that stores values under unique keys. With a hash table behind it, finding a key takes O(1) time on average. In a nested map, the values are maps themselves. In this solution, the outer map has an inner map for each product, and the inner map has the sum for each month.

The algorithm works as follows:

1. Collect the different months in a set, and sort them.
2. For each sale, add its amount to the sum for its product and its month. A sum that isn't in the map yet starts at 0.
3. For each product, create a row with one amount for each of the sorted months. If the product has no sum for a month, the amount is 0.

All the months have to be known before the first row is created, because every row needs the same months in the same order. In the example, the first sale is from February, and January only appears in the second one. Months such as `2027-01` can be sorted as strings, because the year comes first and all of them have the same length.

The rows follow the order in which the products first appear, so the outer map has to keep its keys in the order in which they were added.

| Product | Sums in the map | Amounts for 2027-01 and 2027-02 |
| ------- | --------------- | ------------------------------- |
| Lamp    | 2027-02: 4000   | 0, 4000                         |
| Rug     | 2027-01: 9000   | 9000, 0                         |

**Why it's faster than brute force:** The brute-force solution goes through all the sales again for every cell. With s sales, p products and m months, that takes O(s × p × m) time. The map needs only one pass over the sales, so the algorithm takes O(s + m log m + p × m) time on average, where m log m is for sorting the months and p × m for filling the table.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what if there are many products and months, and few sales?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(s + m log m + p × m) on average, for s sales, m months and p products. The parts are reading the sales, sorting the months and filling the table.
- **Space:** O(s + p × m). The table is the result and has a cell for every product and month. The maps and the list of months grow with the sales.
- **The follow-up:** Most cells are then 0, and p × m can be far larger than s. Returning only the amounts that exist keeps the space at O(s), and the page can show a 0 where there's nothing.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
