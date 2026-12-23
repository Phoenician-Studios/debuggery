Each node links to the next one. The list keeps the first node, called the head, and the last one, the tail, so adding at either end is quick.

To remove a value you need the node _before_ it, because that's the one whose link changes. The loop carries `previous` along for that. When there's no previous node you're removing the head, and when the removed node was the tail, the tail moves back.

`reverse` is a classic interview question. Walk the list once and turn each link around. You need three names at every step: the node you came from, the node you're on, and the one you're about to lose.
