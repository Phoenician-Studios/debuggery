This problem is a version of **Top K Frequent Words**, a common interview question, with tags instead of words.

The solution counts the tags with a **map**, and then sorts them by their counts. A map is a collection that stores values under unique keys. With a hash table behind it, finding a key takes O(1) time on average. In this solution, the keys are the tags, and the values are their counts.

The algorithm works as follows:

1. For each tag in the list, add 1 to its count in the map. A tag that isn't in the map yet starts at 0.
2. Sort the different tags by their counts, the highest first. If two counts are equal, sort those tags alphabetically.
3. Return the first tags, up to the limit.

The limit has to come last, because the position of a tag is only known after the sort. In the example, `node` comes before `git` in the list, but after it in the sorted order.

| Tag  | Count | In the result      |
| ---- | ----- | ------------------ |
| css  | 2     | yes                |
| git  | 1     | yes                |
| node | 1     | no, the limit is 2 |

**Why it's faster than brute force:** The brute-force solution goes through the whole list once for every different tag to count it. For n tags, u of them different, that takes O(n × u) time. The map counts all the tags in a single pass, so the algorithm takes O(n + u log u) time on average, including the sort. If the limit is much smaller than u, a heap can replace the sort, as the follow-up question below shows.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what would you change for millions of different tags?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n + u log u) on average, where n is the number of tags and u is how many different ones there are. Counting takes n steps, and sorting the counts takes u log u.
- **Space:** O(u) for the counts and the list that gets sorted. The result is only `limit` long.
- **The follow-up:** Keep the best `limit` tags in a min-heap, and don't sort the rest. With k for `limit`, that's O(n + u log k). The counts still take O(u) space.

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
