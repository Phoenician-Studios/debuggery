`merge` stores 1 for a new tag, and adds 1 to the count of one that's already there.

Java compares strings by the codes of their characters, where A to Z come before a to z, and `Vue` would come before `css`. So the names are first compared without regard to case. The second comparison gives `CSS` and `css` a fixed order, because a `HashMap` has none. If tags have accented letters, sort them with a `Collator`, which follows the rules of a language.
