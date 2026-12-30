In Python, use `dict`, or `set` when you only need the keys. A `dict` keeps one entry in each slot like the second build, and it remembers the order in which the keys were added.

```python
from collections import Counter, defaultdict

stock = {"tea": 12, "rice": 40}
print("Tea:", stock["tea"])
print("Salt:", stock.get("salt"))
print("Salt, or 0:", stock.get("salt", 0))

by_letter = defaultdict(list)
for name in ["Ana", "Bo", "Abe"]:
    by_letter[name[0]].append(name)
print("By first letter:", dict(by_letter))

print("Most common:", Counter("banana").most_common(2))
```

```output
Tea: 12
Salt: None
Salt, or 0: 0
By first letter: {'A': ['Ana', 'Abe'], 'B': ['Bo']}
Most common: [('a', 3), ('n', 2)]
```

`stock["salt"]` would raise a `KeyError`. Reading a missing key from a `defaultdict` with square brackets adds it, so use `in` when you only want to know whether a key is there.

A key has to be hashable. Among the built-in types, that means the immutable ones: a string or a number works, a tuple works if its items are hashable too, and a list doesn't. Python 3.15 added `frozendict`, an immutable dictionary, so a dictionary can now be a key as well:

```python
prices = {(1, 2): "cell", frozendict(size="M", color="red"): 15}
print("Tuple:", prices[1, 2])
print("frozendict:", prices[frozendict(color="red", size="M")])

try:
    prices[["a", "list"]] = 1
except TypeError:
    print("A list can't be a key")
```

```output
Tuple: cell
frozendict: 15
A list can't be a key
```

The hash of a string is different each time you start Python. That way nobody can send you thousands of keys that they know will collide, an attack called hash flooding. It also means that you can't save the result of `hash()` and compare it later.
