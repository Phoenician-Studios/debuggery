`sorted` returns a new list. `list.sort` changes the list and returns `None`, so `items = items.sort()` loses your list. Both are stable, and they use Timsort, a form of merge sort that takes advantage of parts that are already in order.

You pass a `key`, which is a function that returns the value to sort by. It's called once for each item. To decide ties with a second rule, return a tuple:

```python
people = [("Emma", "Oslo", 40), ("Zoe", "Lima", 24), ("Ali", "Oslo", 31)]


def names(key):
    return [name for name, _, _ in sorted(people, key=key)]


print("City, then name:", names(lambda person: (person[1], person[0])))
print("City, then oldest:", names(lambda person: (person[1], -person[2])))
```

```output
City, then name: ['Zoe', 'Ali', 'Emma']
City, then oldest: ['Zoe', 'Emma', 'Ali']
```

The second key makes the age negative, so the oldest person in each city comes first. That doesn't work with strings. Sort twice instead, and start with the rule that only decides ties. The second sort keeps the result of the first one for equal cities, because it's stable, even with `reverse=True`:

```python
people = [("Emma", "Oslo"), ("Zoe", "Lima"), ("Ali", "Oslo")]
people.sort(key=lambda person: person[0])
people.sort(key=lambda person: person[1], reverse=True)
print(people)
```

```output
[('Ali', 'Oslo'), ('Emma', 'Oslo'), ('Zoe', 'Lima')]
```

Values that can't be compared, such as `None` and a number, raise a `TypeError`. Use a key that handles the missing ones, such as `(value is None, value or 0)`. It puts them at the end.
