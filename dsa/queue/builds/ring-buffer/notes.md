Leave the items where they are and move the front instead. Keep one block, the position of the first item, and a count. Taking an item moves the start one slot along. When a position runs past the end of the block, it wraps around to 0, which is what the remainder operator does here. This is called a **circular buffer**, or ring buffer.

When the block is full, copy the items to one twice the size. Copy them in queue order, starting from the front, so that the new block starts at 0 again. Copying the block as it is would leave a gap in the middle of the queue.

If you never let it grow, you have the fixed-size buffer used for audio, logs and network cards.
