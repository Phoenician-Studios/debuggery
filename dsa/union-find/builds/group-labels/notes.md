Every item gets a label, which at first is its own number. Two items are in the same group when their labels are equal. This version is known as quick-find, because `find` only reads a label.

To join two groups, go through all the items and change one label into the other. Read both labels before the loop starts. If you read them from the list inside the loop, one of them changes halfway through, and some items keep the old label.

Asking takes a single comparison, and there's hardly any code that could go wrong, so this is a reasonable choice for a few hundred items. With a hundred thousand, joining all of them takes about ten billion steps.
