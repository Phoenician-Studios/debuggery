The tasks form a graph: each one points at the tasks it waits for. To place a task, place everything it points at first, then add it to the end. This is called a topological sort. Package managers and build tools use the same idea to decide what to install or build first.

A task goes through three stages: not seen, being placed, placed. Two tasks can share something they wait for, and meeting a _placed_ task again is normal. Meeting one that's still _being placed_ means you followed the arrows back to where you started, which is a circle. One "seen" set can't tell the two apart.

The other well-known way is to keep taking a task with nothing left to wait for. If you run out of those with tasks remaining, there's a circle. It avoids recursion, which matters if a chain can be many thousands of tasks long.
