This is **separate chaining**: every slot holds a short list of entries, called a bucket. To find a key, the map calculates its hash, goes to the bucket, and compares the few keys that are there.

The hash function goes through the characters of the key. For each one, it multiplies the result so far by 31, adds the character's code, and keeps 32 bits. Because of the multiplication, the order of the letters counts, so `tea` and `eat` get different hashes. The remainder after dividing the hash by the number of slots is the index of the slot.

When there are more than three entries for every four slots, the map doubles the slots and adds every entry again.

Java's `HashMap` works this way. Removing an entry is simple, and a map that's nearly full only has slightly longer buckets.
