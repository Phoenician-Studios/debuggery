Sorting by start does most of the work. Once the meetings are in order, each one either touches the block you're building or starts a new one, so a single pass is enough.

The end of a joined block is the later of the two ends. Taking the newer meeting's end looks right until a half-hour call sits inside a three-hour workshop.

`toSorted` leaves the caller's array alone, and spreading each meeting into a new object means that stretching a block can't change the meeting it started from. Sorting costs the most here, so the time is O(n log n).
