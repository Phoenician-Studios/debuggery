> A **trie**, or prefix tree, is a tree that stores words letter by letter, so words with the same beginning share the same path from the root.

In a trie, "car", "card" and "care" share their first three steps. The name comes from "retrieval" and is usually pronounced "try".

A hash map can tell you whether it contains "card", but to find the words that start with "car", it has to look at all of them. In a trie, you follow three letters, and every word below that point is a match. That's useful for autocomplete, which suggests words while somebody types, for the routes of a web framework, and for the prefixes of phone numbers.

## What matters most

- **Mark where a word ends.** If you store "card", the path for "car" exists as well. Without a mark on the last node of each word, the trie would say that it contains "car" although nobody added it.
- **The number of words doesn't matter.** Finding a word takes as many steps as it has letters, whether there are ten words or ten million.
- **A trie needs a lot of memory.** Every letter that isn't shared takes a node of its own. If you only need exact matches, use a hash set.
- **For words that don't change, a sorted list does the same job.** Words with the same prefix are next to each other there, so a single binary search finds the first of them. Try that before you build a trie.
- **A node can store more than the mark.** If each one counts the words below it, you know how many words share a prefix without visiting them.
