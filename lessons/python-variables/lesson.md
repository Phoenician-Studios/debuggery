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

Python has no keyword for declaring a variable. The first assignment creates it, and a later one gives it another value. Names are written in `snake_case` by convention.

The new value can even have a different type, because in Python the type belongs to the value and not to the variable. `seats = "sold out"` would run, but every line that calculates with `seats` would then fail, so give the text a variable of its own.

A variable that you create inside a function is a **local variable**, and its **scope** is the whole function. It's still there after the `if` or the loop in which you created it.

## types

```python
swimmer = "Ana"
laps = 40
lap_meters = 12.5
is_finished = True

if is_finished:
    print(f"{swimmer} swam {laps * lap_meters} meters")
print(type(swimmer), type(laps), type(lap_meters), type(is_finished))
```

```output
Ana swam 500.0 meters
<class 'str'> <class 'int'> <class 'float'> <class 'bool'>
```

The types you'll use most are `str` for text, `int` for integers, which are whole numbers, `float` for numbers with a fraction, and `bool` for `True` and `False`. `type` tells you which one a value has.

Every value in Python is an object, numbers included, and a variable refers to one. Two variables can refer to the same object, so a change made through one of them is visible through the other.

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

Python can't prevent reassignment while the program runs. By convention, a name in capitals marks a constant, but nothing enforces it. If you annotate the variable with `Final` from the `typing` module, a type checker such as mypy reports a second assignment.

If the contents shouldn't change either, use a **tuple** instead of a list, as in `("oak", "ash")`. A tuple is **immutable**: once it's created, you can't add, remove or replace items.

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

Python is dynamically typed, so nothing goes wrong until the program reaches that line, which may be weeks after the release. The `try` is only there to show the message.

Python is also **strongly typed**, which means that it doesn't convert a value to an unrelated type to make an operation work. It does convert between numbers, so `1 + 2.5` is 3.5, but it won't add a number to text. JavaScript, which is weakly typed, would have converted the number to text and answered 411.

To find these mistakes before the program runs, add **type hints**, as in `def next_age(age: int) -> int:`. Python doesn't enforce them, but a type checker reports every call that passes text, usually while you're still typing.

## numbers

```python
print(7 / 2, 6 / 2)
print(7 // 2, -7 // 2)
print(0.1 + 0.2)
print(2**100)
```

```output
3.5 3.0
3 -4
0.30000000000000004
1267650600228229401496703205376
```

- `/` on two integers always gives a `float`, even when nothing is left over, so 6 / 2 is 3.0.
- `//` is **floor division**, which rounds down. For a negative result, that's away from zero, so -7 // 2 is -4.
- An `int` can get as large as your memory allows, so it never overflows.

For money, Python has `Decimal`.

## missing

```python
ana = {"name": "Ana"}
phone = ana.get("phone")

if phone is None:
    print("No phone number")
else:
    print(f"Call {phone}")
```

```output
No phone number
```

`None` stands for the absence of a value. `get` returns it when a dictionary doesn't have the key, and so does a function that ends without a `return`. Calling a method on `None` raises an `AttributeError`.

Check for it with `is None` and not with `== None`, because a class can decide for itself what `==` means. `if not phone` is a different check, which is also true for 0 and for an empty string.

## explaining

<details>
<summary>What a good answer covers</summary>

- Reassigning gives the variable another value. Mutating changes the object that the variable refers to.
- Python can't prevent reassignment while the program runs. A name in capitals is a convention, and only a type checker looks at `Final`.
- To prevent mutation, use an immutable type, such as a tuple or a frozen dataclass.
- Neither goes deeper than one level. A list inside a tuple can still change.

</details>
