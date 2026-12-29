The optimal solution uses a **map**. A map is a collection that stores values under unique keys. With a hash table behind it, finding a key takes O(1) time on average. In this solution, the keys are the ids, and the values are the posts. The map finds the parent of a reply, which is the post that it answers.

The algorithm goes through the posts twice:

1. Copy every post, give the copy an empty list of replies, and store it in the map under its id.
2. For each copy, in the original order, look up its parent in the map. If there is one, add the copy to the parent's list of replies. If there isn't, add the copy to the top level.

There's no parent if the post starts a conversation, or if the post that it answers was deleted. The first pass has to be complete before the second one starts, because a reply can come before its parent in the list.

The map and the lists of replies contain references to the same copies. When a reply is added to a post that's already inside another one, it therefore shows up there as well, so conversations can be nested to any depth.

| Post | Parent | Added to         |
| ---- | ------ | ---------------- |
| a    | none   | the top level    |
| b    | a      | the replies of a |

**Why it's faster than brute force:** The brute-force solution searches the whole list for the replies to each post, which takes O(n²) time. With the map, every reply finds its parent with one lookup, so the algorithm takes O(n) time on average.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **what changes if every post comes after the one that it answers?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n) on average, where n is the number of posts. Both passes go through the list once, and finding a parent in the map is O(1) on average.
- **Space:** O(n). The result holds a copy of every post, and the map takes another O(n).
- **The follow-up:** One pass is enough then. When the loop comes to a reply, its parent is already in the map, unless it was deleted. The time and the space stay O(n).

New to costs like these? [Start with Big O](/big-o/reading-big-o).

</details>
