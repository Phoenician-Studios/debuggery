Python has no class for a trie, but dictionaries inside dictionaries make one with a few lines of code. `setdefault` returns the child, and adds it first if it's missing. The empty string marks the end of a word, because no letter can be equal to it:

```python
END = ""

trie = {}
for word in ["car", "card", "dog"]:
    node = trie
    for letter in word:
        node = node.setdefault(letter, {})
    node[END] = True

print(trie)
```

```output
{'c': {'a': {'r': {'': True, 'd': {'': True}}}}, 'd': {'o': {'g': {'': True}}}}
```

That's fine in an interview if you explain it. In code that other people maintain, a class with named fields is easier to follow.

If the words rarely change, keep them in a sorted list and use `bisect`. The matches start at the place where the prefix would go, one after the other:

```python
from bisect import bisect_left
from itertools import takewhile

words = sorted(["care", "dog", "card", "cat", "car"])


def starting_with(prefix):
    start = bisect_left(words, prefix)
    following = (words[i] for i in range(start, len(words)))
    return list(takewhile(lambda word: word.startswith(prefix), following))


print("Starting with car:", starting_with("car"))
print("Starting with d:", starting_with("d"))
```

```output
Starting with car: ['car', 'card', 'care']
Starting with d: ['dog']
```

The build collects its words with a recursive function that goes one call deeper for each letter. Python stops at about 1,000 nested calls. No word is that long, but the path of a file or a piece of DNA might be.
