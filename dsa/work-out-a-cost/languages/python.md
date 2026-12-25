In Python, `in` on a list compares the items one after the other, so it's a loop. On a set or a dictionary, it's a single lookup. This example looks for 100 guests in both, and the class counts how often two guests are compared:

```python
class Guest:
    compared = 0

    def __init__(self, number):
        self.number = number

    def __eq__(self, other):
        Guest.compared += 1
        return self.number == other.number

    def __hash__(self):
        return hash(self.number)


def comparisons(arrived):
    Guest.compared = 0
    for number in range(100):
        Guest(number) in arrived
    return Guest.compared


guests = [Guest(number) for number in range(100)]
print("Comparisons in a list:", comparisons(guests))
print("Comparisons in a set:", comparisons(set(guests)))
```

```output
Comparisons in a list: 5050
Comparisons in a set: 100
```

Slices are another loop that people overlook, because they copy. If a recursive function calls itself with `items[1:]`, it copies the rest of the list every time, and even a simple sum becomes O(n²). Pass the position along instead, or use a loop.

These contain a loop as well: `insert(0, item)`, `pop(0)`, `index`, `count`, `max`, `sum` and `list + list`.
