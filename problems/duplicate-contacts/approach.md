Turn each email into a key first (`trim`, then `toLowerCase`), and remember the keys in a `Set`. A contact is kept only if its key hasn't been seen.

Looking a key up in a Set takes about the same time however many it holds, so the whole thing is one pass over the list. The version that calls `find` on the results for every contact works too, but on 10,000 contacts it does tens of millions of comparisons.

The key is only for comparing. Returning it in the contact would quietly edit what someone typed.
