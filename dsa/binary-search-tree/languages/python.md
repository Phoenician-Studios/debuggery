The standard library of Python has no sorted map or sorted set. The closest thing is a sorted list with the `bisect` module. Finding the place for a new value is O(log n). `insort` is O(n), because everything after that place moves, but lists move their items fast, so this works well up to many thousands of values:

```python
from bisect import bisect_left, insort

bookings = [900, 1100, 1530, 1700]
insort(bookings, 1300)
print(bookings)

print("First from 3 pm on:", bookings[bisect_left(bookings, 1500)])
start, end = bisect_left(bookings, 1000), bisect_left(bookings, 1600)
print("From 10 am to 4 pm:", bookings[start:end])
```

```output
[900, 1100, 1300, 1530, 1700]
First from 3 pm on: 1530
From 10 am to 4 pm: [1100, 1300, 1530]
```

`bisect_left` returns the position before any equal values, and `bisect_right` the one after them. Both take a `key`, so a list of tuples or objects can be sorted by one of their fields:

```python
from bisect import bisect_left

people = [("Ana", 28), ("Bo", 35), ("Cy", 52)]
position = bisect_left(people, 40, key=lambda person: person[1])
print("First one aged 40 or more:", people[position])
```

```output
First one aged 40 or more: ('Cy', 52)
```

If you need a sorted container for more than that, the usual choice is the `sortedcontainers` package. It isn't a tree inside. It keeps a list of short sorted lists, so an insert only has to move the items of one of them.
