> A **variable** is a name for a value. Python is **dynamically typed**, which means that the value has a type and the name doesn't, so the same name can refer to a number now and to text later.

That makes Python quick to write. It also means that nothing checks your types before the program runs. If a function expects a number and gets text, you find out when that line runs, and that may be weeks later, for the first customer who gets that far.

This program describes a theater, and later marks it as sold out:

```python
city = "Lisbon"
seats = 40
stage_width = 6.5
is_open = True

if is_open:
    print(f"The theater in {city} has {seats} seats")
    print(f"Its stage is {stage_width} meters wide")

print(type(seats))
seats = "sold out"
print(type(seats))
```

```output
The theater in Lisbon has 40 seats
Its stage is 6.5 meters wide
<class 'int'>
<class 'str'>
```

You don't declare a variable. The first `=` creates it. The last lines show that Python lets `seats` change from a number to text, but don't do that in real code. Every line that calculates with `seats` would now fail, so give the text a name of its own.

By convention, names are written in `snake_case`, and a value that should never change is in `CAPITALS`. Python doesn't enforce either of them.

The types you'll use most are `int` for whole numbers, `float` for numbers with a fraction, `bool` for `True` and `False`, and `str` for text. `None` says that there's no value.

## Python doesn't convert types for you

What you read from a form, a file or the keyboard is text, even when it looks like a number. Adding a number to it raises a `TypeError`, so convert it first:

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

The `try` is only there to show the message. In your own code, a `TypeError` is a mistake to fix and not something to catch.

A language that refuses to mix types like this is called **strongly typed**. JavaScript would have answered "411". So Python is both: dynamically typed, because it checks types while the program runs, and strongly typed, because it doesn't convert them without being asked.

## Numbers

Division is where people are most often surprised:

```python
print("7 / 2 is", 7 / 2)
print("6 / 2 is", 6 / 2)
print("7 // 2 is", 7 // 2)
print("-7 // 2 is", -7 // 2)
print("2 ** 100 is", 2**100)
print("0.1 + 0.2 is", 0.1 + 0.2)
```

```output
7 / 2 is 3.5
6 / 2 is 3.0
7 // 2 is 3
-7 // 2 is -4
2 ** 100 is 1267650600228229401496703205376
0.1 + 0.2 is 0.30000000000000004
```

- `/` always gives a `float`, even when the result is whole. Use `//` when you need a position in a list, because a `float` can't be one.
- `//` rounds down. For a negative number that's away from zero, which is why -3.5 becomes -4.
- An `int` can get as large as your memory allows, so it never overflows as it does in Java.
- A `float` stores most fractions only approximately. Count money in whole cents, or use `Decimal`.

## Type hints

A **type hint** says which type you expect. Python doesn't check it while the program runs. A type checker such as mypy or Pyright reads the hints and reports mistakes beforehand, usually while you're still typing.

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

The second call passes text where the hint asks for a number. Python runs it anyway, and `"ha" * 2` happens to be valid. A type checker reports that line. That's why larger projects add hints and run a checker in CI: it finds the kind of mistake that dynamic typing lets through.

## None

A function returns `None` when it has nothing to give you, such as when a contact has no phone number. Check for it with `is`:

```python
contact = {"name": "Ana"}
phone = contact.get("phone")

if phone is None:
    print("No phone number")
```

```output
No phone number
```

`==` asks whether two values are equal, and a class can decide what that means for its objects. `is` asks whether both names refer to the same object. There's only one `None`, so `is` always gives the right answer.
