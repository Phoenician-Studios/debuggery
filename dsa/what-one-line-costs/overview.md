> The **cost of a built-in method** is the work it does behind a single call. `includes` on an array, for example, may check every item, so that one short line is O(n).

A line that takes a single step and a line that goes through a million items look the same on the page. That's how a function with one visible loop becomes the slowest part of an application. You don't have to learn the cost of every method by heart, because three questions tell you what a call has to do.

## Three questions

- **Does it have to look at everything?** Searching a list, finding the largest item and comparing two strings all go through the items: O(n).
- **Does it have to move the other items?** Adding or removing at the front or in the middle of an array moves everything after it: O(n). At the end, nothing has to move: O(1), amortized when you add.
- **Does it return a new copy?** Slicing, joining and converting copy what they return: O(size of the result).

## What matters most

- **Look for these calls inside loops.** A single O(n) line rarely matters. The same line in a loop over n items is O(n²), and that's a common reason why pages get slower as the data grows.
- **Choose the structure for what you do most often.** For many lookups, use a set or a map. To add and remove at both ends, use a deque. To get the smallest item again and again, use a heap. To keep items in order, use a balanced search tree.
- **Calls to a database or another service cost the most.** If you ask for a list and then for the details of each item, that's one call plus n more, which is known as the N+1 query problem. Ask for all the details in one call.
- **Read the documentation when you aren't sure.** It often states the cost.

The section about your language has a table with the most common methods.
