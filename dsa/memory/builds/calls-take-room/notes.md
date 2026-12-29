Both versions add up 100 prices. In the first one, the function calls itself for the rest of the list and has to wait for the result. Every call keeps its variables in a stack frame until it returns, and at the deepest point 101 of them are open. That's O(n) space, although the code never creates a list.

The loop needs a single running total, which is O(1) space.

What counts is how deep the calls go, and not how many there are in total. A recursive walk through a balanced tree makes n calls, and at most about log n of them are open at the same time.
