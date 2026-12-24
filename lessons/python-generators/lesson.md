> A **generator** is a function that uses `yield` to hand out values one at a time. Calling it runs none of its code. It returns an iterator, and each time you ask that iterator for a value, the function runs on to its next `yield` and pauses there.

```python
def numbered(lines):
    print("started")
    for number, line in enumerate(lines, start=1):
        yield f"{number}: {line}"


rows = numbered(["soup", "bread"])
print("nothing has run yet")
print(next(rows))
print(next(rows))
print(next(rows, "no more"))
```

```output
nothing has run yet
started
1: soup
2: bread
no more
```

While it's paused, a generator keeps its local variables. Usually a `for` loop calls `next` for you.

People use the word for two things: the **generator function**, here `numbered`, and the **generator iterator** that it returns, here `rows`. Each call returns a new one.

## Iterable and iterator

- An **iterable** is anything you can loop over, such as a list, a string or a dictionary. `iter(...)` gives you an iterator for it.
- An **iterator** gives you the next value with `next(...)`, and raises `StopIteration` when there are none left. It remembers where it is, and it only goes forward.

A `for` loop calls `iter` once, then `next` until it gets `StopIteration`. A list is iterable but isn't an iterator, so you can loop over it as often as you like. What a generator function returns is an iterator, so it works **once**:

```python
squares = (n * n for n in range(4))
print(sum(squares))
print(sum(squares))
```

```output
14
0
```

The parentheses make this a **generator expression**. With square brackets it would be a list, and both sums would be 14.

## What it saves

A list has all its values in memory at the same time. A generator has one.

```python
import sys

every_row = [n for n in range(1_000_000)]
one_by_one = (n for n in range(1_000_000))
print(sys.getsizeof(every_row) > 10_000 * sys.getsizeof(one_by_one))
print(sum(n for n in range(1_000_000)))
```

```output
True
499999500000
```

The real difference is larger, because `getsizeof` counts the list itself and not the numbers in it.

That's how you go through a file that's larger than your memory: `for line in file` reads one line at a time. You can also chain generators, where each one works on what the one before hands out. And a generator may never end, if whoever uses it stops asking:

```python
from itertools import islice


def ids(prefix):
    number = 1
    while True:
        yield f"{prefix}-{number}"
        number += 1


print(list(islice(ids("seat"), 3)))
```

```output
['seat-1', 'seat-2', 'seat-3']
```

The price is that you can't ask a generator for its length, or for its tenth value without going through the nine before it.

## Errors come late

Because nothing runs at the call, a check at the top of a generator doesn't run there either.

```python
def pages(size):
    if size < 1:
        raise ValueError("size must be at least 1")
    yield "first page"


result = pages(0)
print("no error so far")
try:
    next(result)
except ValueError as error:
    print("now:", error)
```

```output
no error so far
now: size must be at least 1
```

The error appears where the values are used, which may be far away. If that matters, check in an ordinary function that then returns the generator.

## A short way to write a context manager

`contextlib.contextmanager` turns a generator with one `yield` into a context manager. What's before the `yield` sets up, and what's after it cleans up.

```python
from contextlib import contextmanager


@contextmanager
def step(name):
    print("start", name)
    try:
        yield
    finally:
        print("end", name)


with step("import"):
    print("working")
```

```output
start import
working
end import
```

The `finally` is needed. If the block raises, the exception appears at the `yield`, and without it the last line would be skipped.

## Explain it

Answer out loud before you open the points: **what does `yield` do, and when would you use a generator instead of a list?**

<details>
<summary>What a good answer covers</summary>

- `yield` hands out a value and pauses the function. The next `next()` continues from there, with the same local variables.
- Values are only made when somebody asks for them, which is called lazy evaluation.
- Use one for data that's too large for memory, for values that never end, or when you may stop early.
- Use a list if you need the values more than once, or their number, or one by its position.
- It can only be used once, and its errors appear when it's used, not when it's called.

</details>
