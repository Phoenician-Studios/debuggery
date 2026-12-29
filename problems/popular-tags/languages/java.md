`merge` stores 1 for a new tag, and adds 1 to the count of one that's already there.

Java compares strings by the codes of their characters. In that order, all the uppercase letters come before the lowercase ones, and letters with an accent come after `z`. A `Collator` compares text the way a dictionary does, so `css` comes before `Vue`, and `éclair` before `zebra`. The exact order depends on the language, and `Locale.ROOT` stands for no language in particular.
