A step isn't always something you can see. `sum`, `max`, `in` and slices are all loops, even though there's no `for`. `any` is one too, and it stops as soon as it has the answer.

```python
looked = []


def is_expensive(price):
    looked.append(price)
    return price > 10


print(any(is_expensive(price) for price in [4, 8, 25, 40, 12]))
print(looked)
```

```output
True
[4, 8, 25]
```

It's still O(n), because the price could have been at the end or not there at all.

Constants are easy to notice in Python. `sum(prices)` and your own loop are both O(n), and `sum` is several times faster because its loop is written in C. `timeit` in the standard library measures small pieces of code like that.
