Python has no sorted map or sorted set in its standard library. The closest is a sorted list with the `bisect` module. Finding a place is O(log n), and `insort` is O(n) because the rest of the list moves over. That's fast enough for many thousands of items.

```python
from bisect import bisect_left, insort

bookings = [900, 1100, 1530, 1700]
insort(bookings, 1300)
print(bookings)

print("First one after 3 pm:", bookings[bisect_left(bookings, 1500)])
print(bookings[bisect_left(bookings, 1000) : bisect_left(bookings, 1600)])
```

```output
[900, 1100, 1300, 1530, 1700]
First one after 3 pm: 1530
[1100, 1300, 1530]
```

`bisect_left` gives the position before any equal values, and `bisect_right` the one after. Both take a `key`, so you can keep a list of objects sorted by one of their fields.

```python
from bisect import bisect_left

people = [("Ana", 28), ("Bo", 35), ("Cy", 52)]
position = bisect_left(people, 40, key=lambda person: person[1])
print(people[position])
```

```output
('Cy', 52)
```

When you need a real sorted container, the usual choice is the `sortedcontainers` package. It isn't a tree inside. It keeps a list of short sorted lists, which suits how Python uses memory.
