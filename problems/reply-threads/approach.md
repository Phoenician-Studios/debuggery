Two passes. The first copies every post and gives it an empty `replies` list. The second hands each copy to its parent, or to the top level if there's no parent to be found. By the second pass every post is in the Map, so it doesn't matter which one was listed first.

It works because the Map and the `replies` lists hold _references_ to the same objects. When a reply gets a reply of its own later in the loop, it shows up inside its parent without anyone updating the parent.

Another answer is a function that finds all replies to a post and calls itself on each. It's short and easy to follow, but it goes through the whole list once per post, and it forgets replies whose parent is gone.

### Time and space complexity

Answer out loud before you open this: **what's the time and space complexity?** Then what an interviewer often asks next: **how does it compare with searching the list for the replies to each post?**

<details>
<summary>What a good answer covers</summary>

- **Time:** O(n) on average, where n is the number of posts. Both passes go through the list once, and finding a parent in the Map is O(1) on average.
- **Space:** O(n). The result holds a copy of every post, and the Map takes another O(n) beside it.
- **The follow-up:** Searching the whole list again for every post is O(n²). For 10,000 posts that's 100 million steps. It also calls itself once per level, so a very long chain of replies can overflow the call stack.

New to costs like these? [Start with Big O](#/big-o/reading-big-o).

</details>
