These are the costs that you'll need most often in Python:

| Operation                    | Cost                       |
| ---------------------------- | -------------------------- |
| `list.append`, `list.pop()`  | O(1), amortized            |
| `key in dict`, `item in set` | O(1) on average            |
| `sorted`                     | O(n log n), worst case too |
| `item in list`               | O(n)                       |

You can cause the worst case of a set yourself, by giving every item the same hash. Each new item then has to be compared with all the ones before it. This example adds 100 badges, once with a good hash and once with the same one for all of them:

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


print("Comparisons with a good hash:", comparisons(lambda number: number))
print("With the same hash, at least 4,950:", comparisons(lambda number: 1) >= 4950)
```

```output
Comparisons with a good hash: 0
With the same hash, at least 4,950: True
```

If every badge is compared once with each one before it, that's 4,950 comparisons. Python makes about a thousand more, because its search through the table reaches some badges twice.

If you write `__hash__` yourself, return `hash((self.a, self.b))` with the same fields that `__eq__` compares.
