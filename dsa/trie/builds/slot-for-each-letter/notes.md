If all words use the same small alphabet, each node can have 26 slots instead of a map, one for each letter from a to z. The slot of a letter is its distance from "a".

This version has no objects for its nodes at all. A node is a number, and node 3 owns the slots 78 to 103 of one long list. Each slot holds the number of the next node. The root is node 0, and no node ever leads back to it, so a 0 can mean "empty".

Going through the slots in order visits the words alphabetically, so nothing has to be sorted. In exchange, only those 26 letters are allowed. A capital letter or a hyphen would get a slot outside the node's own 26. That slot usually belongs to another node, and writing to it would damage that node without an error. That's why `add` checks the word first.
