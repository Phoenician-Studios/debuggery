> A **dictionary** is a collection that stores values under unique keys. A **set** is a collection of unique values. Both find an item without looking through the others, in constant time on average.

In Python, a dictionary has the type `dict`. Other languages call it a hash map or a hash table.

Many problems come down to remembering what you've already seen: how often a word appears, which orders belong to the same customer, whether two lists have something in common. If you search a list for that, Python looks at one item after another, and inside a loop that adds up quickly. A dictionary or a set goes straight to the item, however many there are.

A flower shop uses a dictionary for its stock:

```python
stock = {"tulip": 40, "rose": 12}
stock["lily"] = 5
stock["rose"] -= 2

print("rose:", stock["rose"])
print("iris" in stock)
print(stock.get("iris"), stock.get("iris", 0))

for name, count in stock.items():
    print(name, count)
```

```output
rose: 10
False
None 0
tulip 40
rose 10
lily 5
```

`stock["iris"]` would raise a `KeyError`, because there is no such key. `get` returns `None` instead, or the default that you pass. Use the brackets when the key has to be there, because then a mistake fails on the line where it happens. With `get`, the `None` travels on and causes an error somewhere else.

A dictionary keeps its keys in **insertion order**, which is the order in which they were added.

## Counting and grouping

Two tasks come up so often that Python has a type for each. `Counter` counts how often each value appears, and `defaultdict(list)` collects values into groups. Here they count the votes for lunch, and group trees by the length of their names:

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

A `defaultdict(list)` creates an empty list the first time you use a key, so you don't have to check whether the group exists. It does that when you only read, too: `by_length[9]` adds an empty group for 9. Use `get` if you just want to look.

Many interview questions are one of these two in disguise. "Which words are made of the same letters?" is grouping, with the sorted letters as the key.

## What can be a key

A key has to be **hashable**. Python calculates a number from it, the hash, which says where the entry is stored. If the key could change, its hash would change with it, and Python would look in the wrong place.

Strings and numbers can't change, so they're hashable, and so is a tuple of them. A list isn't. A theater that stores its seats by row and number finds that out here:

```python
seats = {("A", 1): "Ana"}

try:
    seats[["A", 2]] = "Bo"
except TypeError as error:
    print("TypeError:", error)

print({1: "int", 1.0: "float", True: "bool"})
```

```output
TypeError: cannot use 'list' as a dict key (unhashable type: 'list')
{1: 'bool'}
```

The last line creates a dictionary with three keys, and one entry is left. `1`, `1.0` and `True` are equal and have the same hash, so for a dictionary they're the same key. That matters when keys come from different sources, such as a file with integers and one with floats.

Objects of your own classes are hashable, and each object is a key of its own. If you define `__eq__`, so that two objects with the same data are equal, Python takes the hash away until you define `__hash__` as well. `@dataclass(frozen=True)` writes both for you.

## Sets

A set works like a dictionary that has keys and no values. It answers questions about two groups in one step, such as who was invited to a party and who came:

```python
invited = {"Ana", "Bo", "Cy"}
arrived = {"Bo", "Cy", "Di"}

print("Both:", sorted(invited & arrived))
print("Didn't come:", sorted(invited - arrived))
print("Everybody:", sorted(invited | arrived))

print(list(dict.fromkeys(["b", "a", "b", "c"])))
```

```output
Both: ['Bo', 'Cy']
Didn't come: ['Ana']
Everybody: ['Ana', 'Bo', 'Cy', 'Di']
['b', 'a', 'c']
```

A set has no order, so the example sorts the names before it prints them. `set(items)` is the usual way to remove duplicates. If the order matters, use `dict.fromkeys` as in the last line.

- **An empty set is `set()`.** `{}` is an empty dictionary.
- **Use a set for repeated checks.** `name in names` goes through a whole list, and a set looks in one place. Inside a loop, that's the difference between O(n²) and O(n).
- **Don't add or remove keys while you loop over a dictionary.** Python raises a `RuntimeError`. Loop over `list(stock)` instead. You can give an existing key a new value.

If you need one that can't change, for example as a key, there's `frozenset`, and since Python 3.15 `frozendict`.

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
