In Python, use the `bisect` module. `bisect_left` returns the first index whose item is at least as large as your value, and `bisect_right` the first one whose item is larger. Neither tells you whether the value is there, so you have to check:

```python
from bisect import bisect_left, bisect_right

ages = [3, 8, 8, 8, 21]
start, end = bisect_left(ages, 8), bisect_right(ages, 8)
print("First 8 at:", start)
print("Number of 8s:", end - start)


def contains(items, wanted):
    index = bisect_left(items, wanted)
    return index < len(items) and items[index] == wanted


print("Contains 21:", contains(ages, 21))
print("Contains 50:", contains(ages, 50))
```

```output
First 8 at: 1
Number of 8s: 3
Contains 21: True
Contains 50: False
```

Without `index < len(items)`, looking for 50 would raise an `IndexError`, because 50 would go after the last item.

Both functions take a `key`, which is applied to the items and not to the value that you're looking for. With a `key`, you can also search a `range` for the smallest number that works. `False` comes before `True`, so you look for the first `True`:

```python
from bisect import bisect_left

staff = [("Ana", 24), ("Bo", 31), ("Cy", 40)]
index = bisect_left(staff, 30, key=lambda person: person[1])
print("First one aged 30 or more:", staff[index])

sides = range(1, 1000)
index = bisect_left(sides, True, key=lambda side: side * side >= 200)
print("Smallest side for an area of at least 200:", sides[index])
```

```output
First one aged 30 or more: ('Bo', 31)
Smallest side for an area of at least 200: 15
```

`insort` adds an item at its insertion point. Finding that point is O(log n), but moving the items after it is O(n).
