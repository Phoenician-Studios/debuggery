A shop wants to know how many orders each customer has made. There are two sizes here, so call them c for the customers and o for the orders.

The first way goes through all the orders for every customer, which is O(c × o). If you called it O(n²), you'd hide something useful: three customers with a million orders are no problem, and a million of each are.

The second way puts the customers in a map first, which takes c steps. Each order then needs a single lookup, so the total is O(c + o). Building a map to replace a search inside a loop is the most useful trick on this page.
