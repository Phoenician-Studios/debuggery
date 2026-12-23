When every word uses the same small alphabet, you can swap the map for 26 slots, one for each letter from a to z. The slot for a letter is its distance from "a".

This version has no node objects at all. Nodes are numbers, and node 3 owns slots 78 to 103 of one long list. Each slot holds the number of the next node. The root is node 0 and nothing ever points back to it, so 0 can mean "empty".

Going through the slots in order visits words alphabetically, so there's nothing to sort. In return, a capital letter or a hyphen lands outside the 26 slots and corrupts another node. Check the input before you add it.
