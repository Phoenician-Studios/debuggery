> A **dictionary** (`dict`) maps keys to values. A **set** holds values without repeats. Both find an item by its hash, so a lookup takes constant time on average, however many items there are.

```python
stock = {"tulip": 40, "rose": 12}
stock["lily"] = 5
stock["rose"] -= 2

print(stock["rose"])
print("iris" in stock, stock.get("iris"), stock.get("iris", 0))
for name, count in stock.items():
    print(name, count)
```

```output
10
False None 0
tulip 40
rose 10
lily 5
```

`stock["iris"]` would raise a `KeyError`. `get` returns `None` instead, or the default you pass. Use the brackets when the key has to be there, so that a mistake shows up at once.

A dictionary keeps the order in which its keys were added. In other languages, the same thing is called a hash map or a hash table.

## Counting and grouping

Many interview problems come down to one of these two.

```python
from collections import Counter, defaultdict

votes = ["soup", "rice", "soup", "salad", "rice", "soup"]
print(Counter(votes).most_common(2))

by_length = defaultdict(list)
for tree in ["oak", "elm", "birch", "maple"]:
    by_length[len(tree)].append(tree)
print(dict(by_length))
```

```output
[('soup', 3), ('rice', 2)]
{3: ['oak', 'elm'], 5: ['birch', 'maple']}
```

`Counter` counts how often each value appears. A `defaultdict(list)` makes an empty list the first time you ask for a key. It does that even when you only read, so looking up a missing key with brackets adds it.

## What can be a key

A key has to be **hashable**: its hash never changes, and it can be compared with `==`. Strings, numbers and tuples of them are. A list isn't, because it can change, and then its hash would no longer lead to where it was stored.

```python
seats = {("A", 1): "Ana"}
try:
    seats[["A", 2]] = "Bo"
except TypeError as error:
    print(type(error).__name__)

print({1: "int", 1.0: "float", True: "bool"})
```

```output
TypeError
{1: 'bool'}
```

The last line surprises people. `1`, `1.0` and `True` are equal and have the same hash, so they're the same key.

Objects of your own classes are hashable by default, and each one is a different key. If you define `__eq__`, you have to define `__hash__` as well, or they can't be keys anymore. `@dataclass(frozen=True)` writes both.

## Sets

```python
invited = {"Ana", "Bo", "Cy"}
arrived = {"Bo", "Cy", "Di"}

print(sorted(invited & arrived))
print(sorted(invited - arrived))
print(sorted(invited | arrived))
print(list(dict.fromkeys(["b", "a", "b", "c"])))
```

```output
['Bo', 'Cy']
['Ana']
['Ana', 'Bo', 'Cy', 'Di']
['b', 'a', 'c']
```

`&` gives what's in both, `-` what's only in the first, and `|` everything. A set has no order, which is why the example sorts them. To remove repeats and keep the order, use `dict.fromkeys`.

- `{}` is an empty dictionary. An empty set is `set()`.
- `name in names` goes through a whole list, but only looks in one place in a set. Inside a loop, that's the difference between O(n²) and O(n).
- Adding or removing keys while you loop over a dictionary raises a `RuntimeError`. Loop over `list(stock)` instead. Giving an existing key a new value is fine.
- For ones that can't change, there's `frozenset`, and since Python 3.15 `frozendict`.

## Explain it

Answer out loud before you open the points: **how does a dictionary find a key, and why can't a list be one?**

<details>
<summary>What a good answer covers</summary>

- It calculates the key's hash, which says where to look, and then compares with `==`.
- That takes O(1) on average. If many keys end up in the same place, it takes O(n) in the worst case.
- The hash must stay the same for as long as the key is in there. A list can change, so Python gives it no hash.
- A tuple works, as long as everything in it is hashable.
- Equal keys must have equal hashes. That's why a class that defines `__eq__` needs `__hash__` too.

</details>
