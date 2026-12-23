A hash map stores values under keys and finds them again without looking through the rest. It does that by turning the key into a number, called its hash, and using the number to pick a slot in an array. To look the key up, do the same sum and go to the same slot.

Two keys can end up in the same slot. That's called a collision, and it's normal: there are far more possible keys than slots. It also happens [much sooner than you'd expect](#/lessons/math-collisions). The builds below differ in what they do about it.

## What matters most

- **O(1) is an average.** It depends on hashes that spread keys out and on having enough slots. When keys pile up in one slot, it slows down to O(n).
- **It has to grow before it's full.** Entries divided by slots is called the load factor. When it passes a limit, often three quarters, make more slots and put every entry in its new place. The slot depends on the number of slots, so nearly everything moves.
- **Equal keys need equal hashes.** The other way round isn't true, so after finding the slot you still compare the keys themselves.
- **Don't change a key while it's in the map.** Its hash changes, the map looks in a different slot, and the entry can't be found.
- **It swaps memory for time.** "Have I seen this before?" inside a loop is the moment to reach for one. It often turns an O(n²) answer into O(n).
- **A set is the same thing without the values.**
