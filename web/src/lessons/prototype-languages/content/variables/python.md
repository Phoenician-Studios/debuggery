## creating

```python
city = "Lisbon"
seats = 40
seats = seats + 10

print(f"The theater in {city} has {seats} seats")
```

```output
The theater in Lisbon has 50 seats
```

You don't declare a variable. The first assignment creates it, and there's no type to write. Python is **dynamically typed**, which means that the value has a type and the name doesn't, so `seats = "sold out"` would be allowed on the next line. Don't do that in real code, because every line that calculates with `seats` would then fail.

By convention, names are written in `snake_case`. A variable that you create inside a function belongs to the whole function, even when you create it in an `if` or a loop.

## reassigning

```python
TREES = ["oak"]
# TREES = ["elm"] would run without an error

TREES.append("ash")
print(TREES)
```

```output
['oak', 'ash']
```

Python has no keyword that prevents reassignment. By convention, a name in `CAPITALS` tells the reader that the value should stay the same, and nothing enforces it. If you annotate the variable with `Final` from the `typing` module, a type checker reports a second assignment, although the program still runs.

When the contents shouldn't change either, use a tuple, which has no `append`.

## checking

```python
age = "41"

try:
    print(age + 1)
except TypeError as error:
    print("TypeError:", error)

print(int(age) + 1)
```

```output
TypeError: can only concatenate str (not "int") to str
42
```

Python checks types while the program runs, so you find out when that line is reached. It's also **strongly typed**, which means that it refuses to add text and a number instead of converting one of them for you. The `try` is only there to show the message.

To find such mistakes earlier, add **type hints**, as in `def next_age(age: int) -> int:`. Python doesn't check them while the program runs. A type checker such as mypy or Pyright does, usually while you're still typing.

## numbers

```python
print(7 / 2, 7 // 2, -7 // 2)
print(0.1 + 0.2)
print(2**100)
```

```output
3.5 3 -4
0.30000000000000004
1267650600228229401496703205376
```

`/` always gives a `float`, even when the result is whole, and `//` rounds down. For a negative number that's away from zero, which is why -3.5 becomes -4. An `int` can get as large as your memory allows, so it never overflows. For money, there's `Decimal`.

## missing

```python
contact = {"name": "Ana"}
phone = contact.get("phone")

print(phone)
if phone is None:
    print("No phone number")
```

```output
None
No phone number
```

`None` is the value for "nothing", and a function without a `return` gives you `None` too. Check for it with `is` and not with `==`, because a class can decide for itself what `==` means. `if not phone` isn't the same check, since it's also true for 0 and an empty string.

## explaining

<details>
<summary>What a good answer covers</summary>

- You can't, at least not while the program runs. A name in `CAPITALS` is a convention, and `Final` is only checked by a type checker.
- Neither of them protects the contents. You can still append to a list or change an attribute of an object.
- To protect the contents, use a type that can't change, such as a tuple or a frozen dataclass. A list inside a tuple can still change.

</details>
