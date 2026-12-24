> A **decorator** is a function that takes a function and returns another one to use in its place. Usually the new one does something before or after it calls the original. Writing `@name` above a `def` applies it.

```python
from functools import wraps


def logged(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        result = function(*args, **kwargs)
        print(f"{function.__name__}{args} -> {result}")
        return result

    return wrapper


@logged
def add(a, b):
    return a + b


add(2, 3)
print(add.__name__)
```

```output
add(2, 3) -> 5
add
```

`@logged` means the same as `add = logged(add)` right after the function. From then on, the name `add` refers to `wrapper`.

- `wrapper` still knows `function` after `logged` has returned. A function that keeps variables from where it was made is a **closure**.
- `*args, **kwargs` accept any arguments and pass them on, so the decorator fits every function.
- Return the result. If you forget it, every decorated function returns `None`.
- `@wraps` copies the name and the documentation of the original. Without it, `add.__name__` would be `wrapper`, which is confusing in logs and error messages.

## When it runs

The decorator itself runs once, when Python runs the `def`. For most functions that's when their module is imported, so a decorator that does slow work makes the import slow. Only the wrapper runs on every call.

```python
def announced(function):
    print("decorating", function.__name__)
    return function


@announced
def greet():
    print("hello")


print("ready")
greet()
```

```output
decorating greet
ready
hello
```

This one returns the original function and only takes note of it. Web frameworks work like that: `@app.get("/users")` saves the function in a list of routes.

## A decorator with settings

`@retry(times=3)` calls `retry` first, and what that returns is the decorator. So there's one more level.

```python
from functools import wraps


def retry(times):
    def decorator(function):
        @wraps(function)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return function(*args, **kwargs)
                except ConnectionError:
                    print("attempt", attempt, "failed")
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


print(forecast())
```

```output
attempt 1 failed
sunny
```

Real retries also wait between attempts, and longer each time, so that a service in trouble isn't flooded. Only retry a call that's safe to repeat, which is called **idempotent**. Otherwise a payment might go through twice.

With several decorators, the one closest to the function is applied first.

## Decorators you'll meet

- `@property` lets you read a method like an attribute, without parentheses.
- `@staticmethod` makes a method that gets no `self`. `@classmethod` makes one that gets the class instead, often as a second way to create an object.
- `@dataclass` works on a class. It adds `__init__`, `__eq__` and a readable way to print it.
- `@functools.cache` remembers the result for each set of arguments, which is called **memoization**.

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

Without the cache, this would make about 76 quadrillion calls. The arguments have to be hashable, and the cache never forgets anything. `@lru_cache(maxsize=1000)` limits it.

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
