> A **queue** is a collection where the first item added is the first one removed, known as FIFO. You add at the back and take from the front.

It's what you want whenever work has to wait its turn: print jobs, messages between services, requests to a slow API.

The hard part is having two busy ends. An array is fast at its back and slow at its front, because taking item 0 moves everything else. Each build below gets around that in its own way.

## What matters most

- **Don't take from the front of a plain array in a loop.** Each take is O(n), so emptying the queue is O(n²). It looks fine with a hundred items and falls over with a hundred thousand.
- **Breadth-first search runs on a queue.** It's how you find the shortest route when every step costs the same. Swap the queue for a stack and you get depth-first search.
- **Decide what happens when it's full.** A queue between a fast producer and a slow consumer grows until memory runs out. Real ones have a limit, and then they block, refuse, or drop the oldest.
- **A deque works at both ends.** The name is said "deck". It can be a queue or a stack, and most languages give you one of these and no plain queue.
- **A priority queue isn't one of these.** It hands you the smallest item first, whatever order they came in, and it's built on a heap.
