A dynamic array is already fast at its end, so the end is the top of the stack. With the top at index 0, every push would have to move all the other items. The array has to grow from time to time, so a push is O(1) [amortized](/big-o/average-and-worst).

The class adds very little code. What it adds is a restriction: the code that uses the stack can't change anything below the top.

Checking that brackets are balanced is the typical first use of a stack. The function pushes every opening bracket. When a closing bracket comes, it has to match the one on top. At the end, the stack has to be empty, or a bracket was opened and never closed. That last check is easy to forget, because most examples of wrong input fail before it.
