Two passes make this simple. The first collects: which months are there, and how much did each product sell in each of them? A `Set` keeps every month once, and a `Map` remembers the order in which products were added.

The second pass draws the table. Every row walks through the same list of months, so all rows have the same length and every number is in the right column. If you build the rows straight from the sales, a product without sales in January gets its February amount in the January column. The page looks fine, and the numbers are wrong.

Months written as `2027-01` sort correctly as text, because the largest part comes first and every part has a fixed length. That wouldn't work with `1/2027`.

Turning rows into columns like this is called a pivot. Databases and spreadsheets can do it as well, and it comes up in nearly every report.
