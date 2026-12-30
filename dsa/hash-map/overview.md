> A **hash map**, also called a hash table, is a data structure that stores values under keys. A hash function calculates a number from each key, called its hash, and the map uses that number to decide where the value goes, so finding a key takes constant time on average.

The hash selects a slot in an array. To look up a key, the map does the same calculation, goes to the same slot, and doesn't have to search the others.

Two keys can end up in the same slot, which is called a collision. That's normal, because there are far more possible keys than slots, and it happens [much sooner than you'd expect](/lessons/math-collisions). The two builds below differ in what they do about it.

## What matters most

- **A lookup is O(1) on average.** That depends on hashes that spread the keys out and on having enough slots. When many keys end up in the same slot, a lookup slows down to O(n).
- **The map has to grow before it's full.** The number of entries divided by the number of slots is called the load factor. When it passes a limit, such as three quarters, the map creates more slots, usually twice as many. The slot of a key depends on how many slots there are, so every entry has to be put in again, which is called rehashing, and about half of them end up in a different slot. That makes this one add O(n). Spread over all the adds, the cost is still O(1) for each, as with a [dynamic array](/dsa/dynamic-array).
- **Equal keys need equal hashes.** The reverse doesn't hold: two different keys can have the same hash. So after finding the slot, the map still compares the keys themselves.
- **Don't change a key while it's in the map.** Its hash changes with it, so the map looks in a different slot and doesn't find the entry.
- **The keys aren't sorted.** To find the smallest one, or all keys between two values, you have to look at every key. A [balanced search tree](/dsa/binary-search-tree) keeps them in order.
- **A hash map often turns O(n²) into O(n).** When a loop asks "have I seen this before?" by searching the whole list, let it ask a hash map instead. The map needs memory for every key.
- **A hash set is a hash map without the values.** Use it when all you need to know is whether a key is there.
