Python allows only 1,000 nested calls by default, and a chain of 1,000 tasks would exceed that. So this solution uses a stack of its own instead of recursion.

A task stays on the stack while the search follows what it waits for. The first time it's at the top, it's marked as in progress, and those tasks are pushed above it. When it's at the top again, all of them have been placed, so it's added to the order.

The standard library has a topological sort too, `graphlib.TopologicalSorter`. It raises a `CycleError` if there's a cycle. A task that isn't in the list is no error there, so you'd have to check for that yourself.
