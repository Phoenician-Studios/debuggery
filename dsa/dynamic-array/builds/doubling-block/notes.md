The array keeps one block and a count of the slots in use. When the block is full, it makes one that's twice as large and copies every item into it.

To insert an item, start at the end and move each item one slot to the right, so that none is overwritten before it has moved. To remove one, move each item after it one slot to the left, and then clear the last slot. Without that, the block still refers to an object that you removed, and its memory can't be freed.

The block has more slots than there are items, so a position is checked against the length. If you checked it against the capacity, reading an empty slot wouldn't raise an error.
