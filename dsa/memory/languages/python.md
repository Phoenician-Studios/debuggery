If a function calls itself more than about 1,000 times, Python raises a `RecursionError`. Python sets this limit itself, long before the memory runs out:

```python
def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)


print("500 calls deep:", depth(500))
try:
    depth(100_000)
except RecursionError as error:
    print("100,000 calls deep:", type(error).__name__)
```

```output
500 calls deep: 500
100,000 calls deep: RecursionError
```

To go through many items without storing them all, use a generator. Square brackets build the whole list. The same expression in parentheses is a generator expression, which produces one item at a time. For a sum, that's all you need:

```python
import sys

squares = [n * n for n in range(100_000)]
one_at_a_time = (n * n for n in range(100_000))

times = sys.getsizeof(squares) // sys.getsizeof(one_at_a_time)
print("The list is over 1,000 times as large:", times > 1000)
print("Sum:", sum(one_at_a_time))
print("Sum again:", sum(one_at_a_time))
```

```output
The list is over 1,000 times as large: True
Sum: 333328333350000
Sum again: 0
```

The last line shows the catch. You can go through a generator only once. After that it's exhausted, and produces nothing more.
