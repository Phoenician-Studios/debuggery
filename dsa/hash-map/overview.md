> A **hash map** is a data structure that stores values under keys. It turns each key into a number, called its hash, and uses that number to decide where the value goes, so finding a key takes constant time on average.

The number picks a slot in an array. To look a key up, the map does the same calculation and goes to the same slot, without looking through the rest.

Two keys can end up in the same slot. That's called a collision, and it's normal: there are far more possible keys than slots. It also happens [much sooner than you'd expect](/#/lessons/math-collisions). The builds below differ in what they do about it.

## What matters most

- **O(1) is an average.** It depends on hashes that spread keys out and on having enough slots. When keys pile up in one slot, it slows down to O(n).
- **It has to grow before it's full.** Entries divided by slots is called the load factor. When it passes a limit, often three quarters, make more slots and put every entry in its new place. The slot depends on the number of slots, so nearly everything moves.
- **Equal keys need equal hashes.** The other way round isn't true, so after finding the slot you still compare the keys themselves.
- **Don't change a key while it's in the map.** Its hash changes, the map looks in a different slot, and the entry can't be found.
- **It keeps no sorted order.** To find the smallest key, or every key between two values, you look at all of them. A [balanced search tree](/#/dsa/binary-search-tree) keeps its keys in order.
- **It swaps memory for time.** "Have I seen this before?" inside a loop is the moment to reach for one. It often turns an O(n²) answer into O(n).
- **A set is the same thing without the values.**
