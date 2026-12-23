Each node has a map from a letter to the next node, and a flag that says a word ends here. The root stands for the empty prefix.

Adding, finding and listing all start with the same walk, so it's worth writing once. It returns the node where the letters lead, or nothing if the path breaks off.

Any character works, including accents and emoji, because the map doesn't care what its keys are. The map gives letters back in no useful order, so the words are sorted at the end.
