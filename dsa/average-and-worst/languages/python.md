The costs you'll quote most in Python:

| Operation                    | Cost                       |
| ---------------------------- | -------------------------- |
| `list.append`, `list.pop()`  | O(1), amortized            |
| `key in dict`, `item in set` | O(1) on average            |
| `sorted`                     | O(n log n), worst case too |
| `item in list`               | O(n)                       |

You can see the worst case of a dictionary by giving every key the same hash. Then each new key is compared with every one before it, and with some of them twice. For 100 keys that comes to at least 4,950 comparisons.

```python
class Badge:
    compared = 0

    def __init__(self, number, hash_value):
        self.number = number
        self.hash_value = hash_value

    def __hash__(self):
        return self.hash_value

    def __eq__(self, other):
        Badge.compared += 1
        return self.number == other.number


def comparisons(hash_of):
    Badge.compared = 0
    {Badge(number, hash_of(number)) for number in range(100)}
    return Badge.compared


print("Good hash:", comparisons(lambda number: number))
print("Same hash for all, at least 4950:", comparisons(lambda number: 1) >= 4950)
```

```output
Good hash: 0
Same hash for all, at least 4950: True
```

If you write `__hash__` yourself, return `hash((self.a, self.b))` over the same fields that `__eq__` compares.
