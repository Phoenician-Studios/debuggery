This is **separate chaining**: every slot holds a short list of entries, called a bucket. To find a key, the map calculates its hash, goes to the bucket, and compares the few keys that are there.

The hash is calculated from the characters. For each one, it multiplies the result so far by 31, adds the character, and keeps 32 bits. Because of the multiplication, the order of the letters counts, so `tea` and `eat` get different hashes. The remainder then turns the hash into the number of a slot.

When there are more than three entries for every four slots, the map doubles the slots and adds every entry again.

Java's `HashMap` works this way. Removing an entry is simple, and a map that's nearly full only has slightly longer buckets.
