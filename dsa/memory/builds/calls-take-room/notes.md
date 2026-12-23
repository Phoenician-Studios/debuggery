A function that calls itself has to wait for the answer, and every waiting call keeps its place in memory. Adding up 100 prices this way has 101 calls waiting at the deepest point. That's O(n) space, although there's no list in sight.

The loop does the same job with one running total. O(1) space.

What counts is how deep the calls go, and not how many there are in total. A recursive walk through a balanced tree makes n calls and only goes log n deep.
