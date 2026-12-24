## Explain it

Answer out loud before you open the points: **how would you suggest words while someone types?**

<details>
<summary>What a good answer covers</summary>

- A trie shares the path for words that begin the same. Walk down the typed letters, and everything below is a match.
- Reaching the prefix takes one step for each letter, however many words are stored. Listing the matches costs extra, and grows with how many there are.
- A hash map would have to look at every word, because it only finds exact keys.
- Mark the nodes where a word ends, or "car" looks like a word when only "card" was added.
- It uses a lot of memory. If the words don't change, a sorted list and one binary search do the same.

</details>
