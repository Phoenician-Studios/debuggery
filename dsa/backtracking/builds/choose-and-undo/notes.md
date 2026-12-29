There's a single list, `chosen`, and every call changes it. A call adds an item, goes deeper, and then removes the item again. So when the loop continues with the next item, the list is as it was at the start of the call.

`start` is the index at which the choices begin. Each call passes on the next index, so an item is never used twice, and each combination comes up in only one order. If items could be used more than once, you'd pass on the same index.

An answer is complete when there's nothing left to spend. It's copied at that moment, because the list keeps changing afterward.
