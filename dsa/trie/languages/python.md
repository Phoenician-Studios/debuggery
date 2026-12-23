Python has no trie class, but plain dictionaries inside each other make a quick one. `setdefault` returns the child, and adds it first if it's missing. The empty string is a safe end mark, because it can't be a letter.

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

That's fine in an interview if you explain it. In code other people maintain, a class with names is easier to follow.

When the words don't change often, keep them in a sorted list and use `bisect`. The matches start where the prefix would go.

```python
from bisect import bisect_left
from itertools import takewhile

words = sorted(["care", "dog", "card", "cat", "car"])


def starting_with(prefix):
    start = bisect_left(words, prefix)
    following = (words[i] for i in range(start, len(words)))
    return list(takewhile(lambda word: word.startswith(prefix), following))


print(starting_with("car"))
print(starting_with("d"))
```

```output
['car', 'card', 'care']
['dog']
```

The build uses a recursive function to collect words. Python stops at about 1,000 nested calls, which no real word reaches, but a trie of file paths or DNA might.
