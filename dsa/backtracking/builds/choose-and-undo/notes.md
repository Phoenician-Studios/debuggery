There's a single list, `chosen`, and every call changes the same one. Add an item, go deeper, then remove it. When the loop moves on, the list is back to how the call found it.

`start` says where to look from. Passing on the next position means an item isn't used twice, and each combination comes up in one order only. If items may be used more than once, pass on the same position.

An answer is complete when nothing is left to spend. It's copied at that moment, because the list keeps changing.
