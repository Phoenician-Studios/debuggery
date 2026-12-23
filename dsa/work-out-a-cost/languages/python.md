`in` on a list is a loop. In a set or a dictionary it's a lookup. The class counts how often two guests are compared.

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
print("List:", comparisons(guests))
print("Set:", comparisons(set(guests)))
```

```output
List: 5050
Set: 100
```

Slices copy, so recursion on `items[1:]` copies the rest of the list on every call. That makes a simple sum O(n²). Pass a position along, or use a loop.

Other loops in disguise: `insert(0, item)`, `pop(0)`, `index`, `count`, `max`, `sum` and `list + list`.
