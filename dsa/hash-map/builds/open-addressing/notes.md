This is **open addressing**: the entries are in the array itself, one in each slot. If another key already has the slot, the map tries the next one, and the one after that, and continues at the start when it reaches the end. Trying one slot after the other is called linear probing. A lookup takes the same path and stops at the key or at an empty slot.

That's why removing an entry can't leave its slot empty. A key further along may have passed that slot on its way, and the next lookup would stop too early. So the map leaves a marker, often called a tombstone, which the output shows as an `x`. Lookups pass over it, and rebuilding the table removes it.

The markers count as used slots when the map decides whether to rebuild. Otherwise the table could fill up with them, and a lookup for a missing key would never reach an empty slot where it can stop.

All entries are in one block of memory, which is fast to read. Python's `dict` works this way too, with a better choice of which slot to try next. The hash here is the length of the key. That's a very poor hash, and it's chosen so that keys collide and you can see where they go.
