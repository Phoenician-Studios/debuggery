Keep a link to the top node, and let each node link to the one under it. Push makes a new node that points at the old top. Pop moves the link down one.

No push ever has to copy the others, so there are no slow ones. In exchange, every item needs a node of its own.

There's a quieter advantage. Nodes never change once they're made, so two stacks can share the same lower part. The undo history here keeps an old version by remembering one link. Nothing gets copied.
