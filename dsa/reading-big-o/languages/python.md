In Python, many steps are hidden in built-ins. `sum`, `max`, a slice, and `in` on a list all go through the items, although there's no `for` in your code. `any` does too, and it stops as soon as it has the answer:

```python
looked_at = []


def is_expensive(price):
    looked_at.append(price)
    return price > 10


print("Any above 10:", any(is_expensive(price) for price in [4, 8, 25, 40, 12]))
print("Looked at:", looked_at)
```

```output
Any above 10: True
Looked at: [4, 8, 25]
```

It's still O(n), because the price could have been the last one, or not there at all.

The constants that Big O leaves out are easy to notice in Python. `sum(prices)` and a loop of your own are both O(n), and `sum` is several times as fast, because its loop is written in C. To measure small pieces of code like these, use `timeit` from the standard library.
