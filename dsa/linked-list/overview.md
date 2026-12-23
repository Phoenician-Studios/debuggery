A linked list puts each item in a small object of its own, called a node. A node holds the item and a link to the next node. The nodes can be anywhere in memory, and the links are what put them in order.

So nothing has to move when you add or remove an item. You change a link or two. The price is that there's no way to jump to item 500 without going through the 499 before it.

## What matters most

- **Inserting is O(1) only once you're there.** Getting there is O(n). "Linked lists have fast inserts" is true at the ends, or when you already hold the node.
- **Arrays usually win in practice.** Each node is a separate object with its own overhead, and following links around memory is slow. Reach for a linked list when you need to remove or move nodes you already hold, as in a cache that drops whatever was used longest ago.
- **Change links in the right order.** Save the next node before you overwrite the link to it, or the rest of the list is gone.
- **Test the small lists.** Most bugs show up with an empty list, a list of one, or when you remove the first or last node.
- **Interviews love the two-pointer tricks.** Move one pointer two steps for every step of another, and the slow one ends up in the middle. If the list loops back on itself, the two meet.
