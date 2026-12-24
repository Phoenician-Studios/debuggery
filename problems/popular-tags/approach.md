Count with a `Map`, then sort the entries by count and break ties by name.

The Map is what makes "any text" safe. A plain object inherits things like `constructor` and `toString`, so `counts['constructor']` finds a function before you've counted anything, and adding 1 to it makes nonsense.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what would you change for millions of different tags?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n + u log u) on average, where n is the number of tags and u is how many different ones there are. Counting takes n steps, and sorting the counts takes u log u.
- **Space:** O(u) for the counts and the list that gets sorted. The result is only `limit` long.
- **The follow-up:** Keep the best `limit` tags in a min-heap, and don't sort the rest. With k for `limit`, that's O(n + u log k). The counts still take O(u) space.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
