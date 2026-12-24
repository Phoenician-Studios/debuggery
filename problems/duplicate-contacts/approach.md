Turn each email into a key first (`trim`, then `toLowerCase`), and remember the keys in a `Set`. A contact is kept only if its key hasn't been seen.

Looking a key up in a Set takes about the same time however many it holds, so the whole thing is one pass over the list. The version that calls `find` on the results for every contact works too, but on 10,000 contacts it does tens of millions of comparisons.

The key is only for comparing. Returning it in the contact would quietly edit what someone typed.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what changes if the same emails are already next to each other?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n) on average, where n is the number of contacts. It's one pass, and each lookup in the Set is O(1) on average.
- **Space:** O(n) for the keys in the Set, when every email is different. The result takes up to O(n) as well.
- **The follow-up:** Then you only compare each key with the one before. The Set isn't needed, and the extra space is O(1). Sorting first to get there costs O(n log n) and loses the original order.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
