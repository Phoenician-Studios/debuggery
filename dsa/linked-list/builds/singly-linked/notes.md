Each node links to the next one. The list keeps the first node, called the head, and the last one, called the tail, so adding at either end is O(1).

To remove a value, you need the node _before_ it, because that's the one whose link changes. The loop carries `previous` along for that reason. If there's no previous node, the head is the one that's removed. If the removed node was the tail, the node before it becomes the new tail.

`reverse` is often asked in interviews. It goes through the list once and turns each link around. At every step it needs three nodes: the one it came from, the one it's at, and the next one, because the link to that is about to be overwritten.
