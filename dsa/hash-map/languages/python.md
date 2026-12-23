In Python this is `dict`, and `set` when you only need the keys. It keeps one entry per slot like the second build, and it remembers the order keys were added.

```python
from collections import Counter, defaultdict

stock = {"tea": 12, "rice": 40}
print(stock["tea"], stock.get("salt"), stock.get("salt", 0), "rice" in stock)

by_letter = defaultdict(list)
for name in ["Ana", "Bo", "Abe"]:
    by_letter[name[0]].append(name)
print(dict(by_letter))

print(Counter("banana").most_common(2))
```

```output
12 None 0 True
{'A': ['Ana', 'Abe'], 'B': ['Bo']}
[('a', 3), ('n', 2)]
```

`stock["salt"]` raises `KeyError`, and `get` returns `None`. Reading a missing key from a `defaultdict` adds it, so use `in` when you only want to check.

A key has to be hashable, which for built-in types means it can't change. A tuple works and a list doesn't. Python 3.15 added `frozendict`, a dictionary that can't change, so now a dictionary can be a key too.

```python
prices = {(1, 2): "cell", frozendict(size="M", colour="red"): 15}
print(prices[1, 2])
print(prices[frozendict(colour="red", size="M")])

try:
    prices[["a", "list"]] = 1
except TypeError:
    print("A list can't be a key")
```

```output
cell
15
A list can't be a key
```

The hash of a string is different each time you start Python. That stops someone from sending you thousands of keys that all collide. It also means you shouldn't store the result of `hash()` anywhere.
