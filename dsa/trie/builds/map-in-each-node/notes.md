Each node has a map from a letter to the next node, and a flag that says whether a word ends here. The root stands for the empty prefix.

Finding a word and listing the words with a prefix both start with the same walk along the letters, so that walk has a function of its own. It returns the node where the letters lead, or nothing if the path ends too early.

To list the words, each call adds a letter to the string so far, which copies that string. Words are short, so it hardly matters. For long keys, such as the paths of files, keep the letters in a list instead: add one on the way down, remove it on the way back up, and join them only where a word ends.

Any character works, including accented letters and emoji, because a map accepts them all as keys. A map doesn't return its keys in alphabetical order, though, so the words are sorted at the end.
