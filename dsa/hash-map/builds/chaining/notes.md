This is **separate chaining**: every slot holds a short list of entries, called a bucket. Hash the key, go to its bucket, and look through the few entries there.

The hash here multiplies by 31 and adds each character, keeping the result to 32 bits. The order of the letters counts, so `tea` and `eat` get different hashes. The remainder then turns the hash into a slot number.

When there are more than three entries for every four slots, `grow` doubles the slots and adds everything again.

Java's `HashMap` works this way. It's easy to get right, removing is simple, and it copes well when it's nearly full.
