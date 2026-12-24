Two passes make this simple. The first collects: which months are there, and how much did each product sell in each of them? A `Set` keeps every month once, and a `Map` remembers the order in which products were added.

The second pass draws the table. Every row walks through the same list of months, so all rows have the same length and every number is in the right column. If you build the rows straight from the sales, a product without sales in January gets its February amount in the January column. The page looks fine, and the numbers are wrong.

Months written as `2027-01` sort correctly as text, because the largest part comes first and every part has a fixed length. That wouldn't work with `1/2027`.

Turning rows into columns like this is called a pivot. Databases and spreadsheets can do it as well, and it comes up in nearly every report.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what if there are many products and months, and few sales?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(s + m log m + p × m) on average, for s sales, m months and p products. The parts are reading the sales, sorting the months and filling the table.
- **Space:** O(s + p × m). The table is the result and has a cell for every product and month. The Maps and the list of months grow with the sales.
- **The follow-up:** Most cells are then 0, and p × m can be far larger than s. Returning only the amounts that exist keeps the space at O(s), and the page can show a 0 where there's nothing.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
