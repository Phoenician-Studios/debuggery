Keep one block and a count of the slots in use. When the block is full, make one twice the size and copy everything across.

To insert, walk backwards from the end and move each item one slot right, so nothing gets overwritten. To remove, walk forwards and move each item one slot left. Clear the last slot afterwards, or the array keeps a removed object alive that nobody can reach.

The block has more slots than items, so check positions against the length and never against the capacity.
