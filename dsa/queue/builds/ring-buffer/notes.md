This version leaves the items where they are and moves the front instead. It keeps one block, the position of the first item, and a count. Taking an item moves the front one slot along. A position that runs past the end of the block starts again at 0, which is what the remainder operator is for. This is called a **circular buffer**, or ring buffer.

When the block is full, the items move to one that's twice as large. They're copied in the order of the queue, beginning at the front, so the new block starts at 0 again. If you copied the block as it is, there would be a gap in the middle of the queue.

Without the growing, this is the buffer with a fixed size that's used for audio, logs and network cards.
