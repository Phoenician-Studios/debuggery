> A **variable** is a name for a value. In Python the value has a **type** and the name doesn't, so the same name can point to a number now and to text later. This is called dynamic typing.

```python
seats = 40
price = 12.5
is_open = True
city = "Lisbon"

if is_open:
    print(f"{city} can take in {seats * price}")

seats = "sold out"
print(type(seats).__name__)
```

```output
Lisbon can take in 500.0
str
```

You don't declare a variable. The first `=` creates it. Names are written in `snake_case`, and a value that's meant to stay the same in `CAPITALS`. That's a convention, and Python doesn't enforce it.

The built-in types you'll use most are `int` for whole numbers, `float` for fractions, `bool` for `True` or `False`, and `str` for text. `None` means that there's no value.

## Types are strict all the same

Python doesn't turn text into a number for you. It raises a `TypeError`, and you convert the value yourself.

```python
age = "41"
try:
    print(age + 1)
except TypeError as error:
    print(error)

print(int(age) + 1)
```

```output
can only concatenate str (not "int") to str
42
```

The `try` is only here to show the message. In real code, you convert the value and don't catch the error.

So Python is dynamically typed, because types are checked while the program runs. It's also strongly typed, because it doesn't mix them without asking.

## Numbers

```python
print(7 / 2)
print(7 // 2)
print(-7 // 2)
print(2 ** 100)
print(0.1 + 0.2)
```

```output
3.5
3
-4
1267650600228229401496703205376
0.30000000000000004
```

`/` always gives a `float`. `//` rounds down, which for a negative number means away from zero. An `int` can be as large as memory allows, so it never overflows the way one does in Java. A `float` can't store most fractions exactly, so use `Decimal` for money, or count in cents.

## Type hints

A **type hint** says which type you expect. Python ignores hints while the program runs. A type checker such as mypy or Pyright reads them and reports mistakes beforehand.

```python
def double(count: int) -> int:
    return count * 2


print(double(4))
print(double("ha"))
```

```output
8
haha
```

The second call breaks the promise, and Python runs it anyway. A type checker would have refused it.

## None

Check for `None` with `is`, not with `==`. There's only one `None`, and `is` asks whether two names point to the same object. A class can redefine `==`, and it can't redefine `is`.

```python
phone = {"name": "Ana"}.get("phone")
if phone is None:
    print("No phone number")
```

```output
No phone number
```
