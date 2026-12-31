This problem is a version of **LRU Cache**, a common interview question. LRU stands for least recently used. An LRU cache has a limited size, and when it's full, it evicts the entry that was used least recently. To **evict** an entry is to remove it to make room.

The optimal solution uses a **map that keeps its entries in order**. A map is a collection that stores values under unique keys. With a hash table behind it, finding a key takes O(1) time on average. In this solution, the entries are in the order of their last use, so the least recently used one is always first.

The two methods work as follows:

- `get` looks up the key. If it isn't there, nothing changes. If it is, `get` moves the entry to the end and returns its value.
- `set` adds the entry at the end. If the key is already there, `set` removes its old entry first. If the cache then has more entries than the limit, `set` evicts the first one.

`set` only evicts after it has added the entry, because replacing a value doesn't need any room. If it evicted first, replacing a value in a full cache would remove another entry for no reason.

| Call                          | Entries, least recently used first | Evicted |
| ----------------------------- | ---------------------------------- | ------- |
| `set('beach', 'beach.jpg')`   | beach                              |         |
| `set('forest', 'forest.jpg')` | beach, forest                      |         |
| `get('beach')`                | forest, beach                      |         |
| `set('city', 'city.jpg')`     | beach, city                        | forest  |

**Why it's faster than brute force:** The brute-force solution stores the time of the last use with each value, and searches all the entries for the oldest time whenever it has to evict one. With a limit of k entries, that takes O(k) time. In the ordered map, the entry to evict is always the first one, so `get` and `set` take O(1) time on average.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **how would you build it without a map that keeps its entries in order?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(1) on average for `get` and `set`. Each one takes a fixed number of operations on the map.
- **Space:** O(k), where k is `limit`. The cache never holds more than one value above it, and only for a moment.
- **The follow-up:** Combine a hash map with a **doubly linked list**. The list keeps the entries in the order in which they were used, and the map leads from each key to its entry. Every entry knows both of its neighbors, so you can move one to the end, or remove the first one, without touching the others. Both methods stay O(1). Many interviewers ask for this version.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
