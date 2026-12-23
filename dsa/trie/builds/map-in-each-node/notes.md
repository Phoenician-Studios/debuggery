Each node has a map from a letter to the next node, and a flag that says a word ends here. The root stands for the empty prefix.

Adding, finding and listing all start with the same walk, so it's worth writing once. It returns the node where the letters lead, or nothing if the path breaks off.

Listing makes each word by adding a letter to the one before, and that copies the letters so far. Words are short, so it hardly matters. For long keys, such as file paths, keep the letters in one list. Add a letter on the way down, take it off on the way back up, and only join them where a word ends.

Any character works, including accents and emoji, because the map doesn't care what its keys are. The map gives letters back in no useful order, so the words are sorted at the end.
