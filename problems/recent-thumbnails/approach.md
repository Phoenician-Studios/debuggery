This is an LRU cache, for "least recently used", and it comes up in interviews a lot. The trick in JavaScript is that a `Map` already keeps its keys in the order they were added. Delete a key and set it again, and it moves to the end. The first key is then always the one to drop.

`set` deletes before it adds, for the same reason. It also checks the size _after_ adding, so replacing a value never pushes another one out.

In a language without an ordered map, you'd pair a hash map with a doubly linked list. Interviewers sometimes ask for that version, so it's worth being able to explain: the map finds an item, and the list moves it to the end without shifting the others.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **why not store a time with each item, and look for the oldest?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(1) on average for `get` and `set`. Each one is a few operations on the Map.
- **Space:** O(k), where k is `limit`. The cache never holds more than one item above it, and only for a moment.
- **The follow-up:** It works, but once the cache is full, every new item has to look through all k times to find the oldest. That's O(k) for each `set`.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
