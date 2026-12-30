This version keeps a link to the top node, and each node links to the one below it. A push creates a node that links to the old top. A pop makes the node below it the new top.

No push ever has to copy the other items, so none of them is slow. In exchange, every item needs a node of its own, which takes more memory than a slot in an array.

Nodes never change after they've been created, so two stacks can share the same lower part, which is called structural sharing. The undo history here saves a version by keeping one link, and nothing is copied. Later edits create new nodes and leave the saved version as it was.
