Python has this in the `bisect` module. `bisect_left` gives the first position that's at least your value, and `bisect_right` the first one above it. Neither says whether the item is there, so check.

```python
from bisect import bisect_left, bisect_right

ages = [3, 8, 8, 8, 21]
start, end = bisect_left(ages, 8), bisect_right(ages, 8)
print(start, end - start)


def contains(items, wanted):
    position = bisect_left(items, wanted)
    return position < len(items) and items[position] == wanted


print(contains(ages, 21), contains(ages, 50))
```

```output
1 3
True False
```

Without `position < len(items)`, looking for 50 would be an `IndexError`.

Both take a `key`, which is applied to the items and not to the value you look for. That also lets you search a `range`, so "the smallest number that works" fits on one line. `False` sorts before `True`, so you look for the first `True`.

```python
from bisect import bisect_left

staff = [("Ana", 24), ("Bo", 31), ("Cy", 40)]
print(bisect_left(staff, 30, key=lambda person: person[1]))

candidates = range(1, 1000)
print(candidates[bisect_left(candidates, True, key=lambda side: side * side >= 200)])
```

```output
1
15
```

`insort` adds an item in the right place. Finding the place is O(log n), but moving the items after it is O(n).
