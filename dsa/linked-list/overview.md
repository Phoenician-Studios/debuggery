> A **linked list** is a sequence of nodes, where each node holds an item and a link to the next node.

The nodes can be anywhere in memory, and only the links put them in order. To add or remove an item, you change a link or two. The other items stay where they are, and there's no block of memory that could get full. In exchange, you can't jump to item 500. You have to start at the first node and follow 500 links.

## What matters most

- **Inserting is O(1) once you're there.** Getting there is O(n). So "linked lists have fast inserts" is true at the ends, or when you already hold the node.
- **An array is usually faster in practice.** Each node is an object of its own, and following links through memory is slow. Choose a linked list when you have to remove or move nodes that you already hold, as in an LRU cache, which evicts the entry that was used least recently.
- **Save the next node before you change the link to it.** Otherwise nothing refers to the rest of the list anymore, and it's lost.
- **Test the short lists.** Removing the first or the last node also changes the start or the end of the list. In a list with a single node it changes both, and in an empty one there's nothing to remove.
- **Fast and slow pointers solve many interview questions.** The fast one moves two nodes for every node that the slow one moves. When the fast one reaches the end, the slow one is in the middle. If the list has a cycle, the two meet, which is how Floyd's cycle detection algorithm finds one.
