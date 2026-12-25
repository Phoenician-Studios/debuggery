> A **queue** is a collection where the first item added is the first one removed, known as FIFO (first in, first out). You add at the back and take from the front.

You need one whenever work has to wait for its turn: print jobs, messages between services, or requests to a slow API.

A queue is used at both ends, and that's what makes it harder to build than a stack. An array is fast at its end and slow at its front, because taking item 0 moves every other item. Each build below solves that in its own way.

## What matters most

- **Don't take from the front of a plain array in a loop.** Each take is O(n), so emptying the queue is O(n²). You won't notice with a hundred items. With a hundred thousand it can take a second, and with a million more than a minute.
- **Breadth-first search uses a queue.** It visits the nearest places first, and that's how it [finds the shortest route](/#/dsa/graph-search) when every step costs the same. With a stack instead of the queue, you get a depth-first search.
- **Decide what happens when it's full.** If work arrives faster than it's done, the queue grows until the memory runs out. So a queue in production has a limit. When it's reached, the queue makes the sender wait, refuses the new item, or drops the oldest one.
- **A deque works at both ends.** The name is short for "double-ended queue" and is pronounced "deck". It can be a queue or a stack, and in Java and Python it's the class to use for both.
- **A priority queue is something else.** It returns the smallest item first, whatever order the items were added in, and it's usually built on a [heap](/#/dsa/heap).
