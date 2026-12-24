> A **trie**, or prefix tree, is a tree that stores words letter by letter, so words with the same beginning share the same path from the root.

"car", "card" and "care" share their first three steps. The name comes from "retrieval" and is usually said "try".

A hash map can tell you whether it holds "card". It can't tell you which words start with "car" without looking at all of them. A trie walks three steps and everything below is your answer. That makes it a good fit for suggestions while someone types, routes in a web framework, and phone number prefixes.

## What matters most

- **Mark where words end.** If you store "card", the path for "car" exists too. Without a mark on the last node, you'd say "car" is a word when nobody added it. This is the usual bug.
- **The number of words doesn't matter.** Finding a word takes as many steps as it has letters, with ten words or ten million.
- **It uses a lot of memory.** Each letter costs a whole node. If you only need exact matches, use a hash set.
- **A sorted list does the same job when words don't change.** Words with the same prefix sit next to each other, so one binary search finds the first. Try that before you build a trie.
- **You can store more than the end mark.** Keep a count in each node and you know how many words share a prefix without visiting them.
