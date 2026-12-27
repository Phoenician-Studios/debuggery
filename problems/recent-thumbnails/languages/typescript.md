A `Map` keeps its keys in the order in which they were added, so it can serve as the ordered map. Setting an existing key again doesn't move it, so the solution deletes the key first and then adds it at the end. `keys()` starts with the key that was added first, which is the least recently used one.

In V8, the engine of Chrome and Node.js, finding that first key takes longer in a very large `Map` with many evictions. A linked list doesn't have this cost.
