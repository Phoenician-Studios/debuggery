Matching orders to customers has two sizes, so call them c and o. They don't have to be anywhere near each other.

Going through every order for every customer is O(c × o). Calling it O(n²) hides that three customers with a million orders is fine and a million of each isn't.

Putting the customers in a map first takes c steps, and then each order is one lookup. That's O(c + o). Turning a multiplication into an addition by building a map is the most useful trick on this page.
