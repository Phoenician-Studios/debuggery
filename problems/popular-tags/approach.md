Count with a `Map`, then sort the entries by count and break ties by name.

The Map is what makes "any text" safe. A plain object inherits things like `constructor` and `toString`, so `counts['constructor']` finds a function before you've counted anything, and adding 1 to it makes nonsense.

Sorting every tag to take a handful is fine at this size. If an interviewer asks about millions of tags, the next step is a heap that only ever holds `limit` of them.
