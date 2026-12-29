> A **decorator** is a function that takes another function and returns one to use in its place. Usually the new function calls the original, and does something before or after it. You apply a decorator by writing `@name` above a `def`.

Logging, permissions, caching and retries have something in common: many functions need them, and they have nothing to do with what those functions are for. A decorator lets you write such a thing once and add it with a single line. The drawback is that a call then does more than the function's own code shows, so use one only when its name says what it does.

A shop wants to see in its log what each price calculation returned. `logged` adds that to any function:

```python
from functools import wraps


def logged(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        result = function(*args, **kwargs)
        print(f"Log: {function.__name__}{args} returned {result}")
        return result

    return wrapper


@logged
def total(price, count):
    return price * count


print("Total:", total(4, 3))
print("Name:", total.__name__)
```

```output
Log: total(4, 3) returned 12
Total: 12
Name: total
```

`@logged` means the same as writing `total = logged(total)` below the function. From then on, the name `total` refers to `wrapper`, and every caller gets the version that writes to the log.

- **`wrapper` still knows `function`,** although `logged` has already returned. A function that keeps the variables from where it was created is called a **closure**.
- **`*args, **kwargs`** accept any arguments and pass them on, so the decorator works with every function.
- **The wrapper has to return the result.** If you forget that, every decorated function returns `None`.
- **`@wraps`** copies the name and the documentation of the original. Without it, the last line would say `wrapper`, and so would your logs and error messages.

## When it runs

The decorator itself runs once, when Python executes the `def`. For most functions, that's when their module is imported. Only the wrapper runs on every call. This matters when a decorator does something slow, because then the import is slow.

It's also useful. Web frameworks have decorators such as `@app.get("/users")`, which don't change the function. They only note which function belongs to which path:

```python
routes = {}


def route(path):
    def register(function):
        print("Registered:", path)
        routes[path] = function
        return function

    return register


@route("/hours")
def opening_hours():
    return "9 to 5"


print("The server starts")
print("GET /hours:", routes["/hours"]())
```

```output
Registered: /hours
The server starts
GET /hours: 9 to 5
```

## A decorator with settings

`@route("/hours")` has parentheses, so there's one more level than before. Python calls `route("/hours")` first, and what that returns is the decorator.

The same goes for a decorator that repeats a call when the connection fails. Here a weather service fails once before it responds:

```python
from functools import wraps


def retry(times):
    if times < 1:
        raise ValueError("times has to be at least 1")

    def decorator(function):
        @wraps(function)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return function(*args, **kwargs)
                except ConnectionError:
                    print(f"Attempt {attempt} failed")
                    if attempt == times:
                        raise

        return wrapper

    return decorator


answers = iter([ConnectionError(), "sunny"])


@retry(times=3)
def forecast():
    answer = next(answers)
    if isinstance(answer, Exception):
        raise answer
    return answer


print("Forecast:", forecast())
```

```output
Attempt 1 failed
Forecast: sunny
```

After the last attempt, `raise` lets the error go on, so the caller finds out. In production, you'd also wait between the attempts, and longer each time, because a service in trouble doesn't recover while everyone keeps calling it. That's called [backoff](/lessons/system-retries). Only repeat a call that's safe to repeat, which is called **idempotent**. A payment that's sent twice may be charged twice.

A function can have several decorators. The one closest to it is applied first.

## Decorators you'll meet

- **`@property`** lets you read a method like an attribute, without parentheses.
- **`@classmethod`** makes a method that gets the class and not an object. It's often used for a second way to create objects.
- **`@staticmethod`** makes a method that gets neither.
- **`@dataclass`** decorates a class. It adds `__init__`, `__eq__` and a readable way to print it.
- **`@functools.cache`** stores the result for each set of arguments, which is called **memoization**.

The last one can turn an impossible calculation into an instant one. This function counts the ways to climb a staircase when you take one or two steps at a time:

```python
from functools import cache


@cache
def ways(steps):
    if steps < 2:
        return 1
    return ways(steps - 1) + ways(steps - 2)


print(ways(80))
```

```output
37889062373143906
```

Without the cache, the function would calculate the same results again and again, in about 76 quadrillion calls. With it, each number of steps is calculated once.

The arguments have to be hashable, because the cache is a [dictionary](/lessons/python-dictionaries). It also never forgets anything, so in a program that runs for weeks it can fill the memory. `@lru_cache(maxsize=1000)` keeps only the thousand results that were used most recently. LRU stands for "least recently used", which is the entry that it drops.

## Explain it

Answer out loud before you open the points: **what is a decorator, and what does Python do when it reads `@logged` above a function?**

<details>
<summary>What a good answer covers</summary>

- It's a function that takes a function and returns the one to use instead.
- `@logged` above `def add` is short for `add = logged(add)`. It runs once, when the function is defined.
- The wrapper accepts any arguments, calls the original, and returns its result. It remembers the original through a closure.
- `functools.wraps` keeps the original's name and documentation.
- It suits things that many functions need, such as logging, permissions, caching or retries. The cost is that a call does more than the function's own code shows.

</details>
