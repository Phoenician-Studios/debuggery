Step through the list `size` items at a time and `slice` out each batch. `slice` stops at the end of the array by itself, so the smaller last batch needs no special case.

Two choices are worth saying out loud in an interview. `slice` copies, while `splice` would remove the items from the caller's array. And checking `size` first matters because a size of 0 would loop forever.

It reads each item once, so the time grows with the length of the list.
