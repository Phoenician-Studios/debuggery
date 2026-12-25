## Explain it

Answer out loud before you open the points: **how would you suggest words while someone types?**

<details>
<summary>What a good answer covers</summary>

- In a trie, words with the same beginning share a path. Follow the letters typed so far, and every word below that point is a match.
- Reaching the prefix takes one step for each letter, however many words are stored. Listing the matches takes extra time, which grows with how many there are.
- A hash map would have to look at every word, because it only finds exact keys.
- Mark the nodes where a word ends. Otherwise "car" looks like a word when only "card" was added.
- A trie needs a lot of memory. If the words don't change, a sorted list and a binary search do the same job.

</details>
