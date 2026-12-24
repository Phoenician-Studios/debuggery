This is **open addressing**: the entries are kept in the array itself, one per slot. If a key's slot is taken by another key, try the next slot, and the one after that, wrapping around at the end. Going one slot at a time is called linear probing. A lookup walks the same way and stops when it finds the key or an empty slot.

That's why you can't simply empty a slot when you delete. A key further along might have walked past it, and the next lookup would stop too early. Leave a marker that says "something was here", often called a tombstone. Lookups walk over it, and rebuilding the table clears the markers out.

The markers count as used slots when you decide whether to rebuild. If they didn't, the table could fill up with them, and a lookup for a missing key would never find an empty slot to stop at.

Everything sits in one block of memory, which is fast to read. Python's `dict` works this way, with a cleverer choice of which slot to try next. The hash here is only the length of the key, a terrible choice made on purpose, so that keys collide and you can see where they go.
