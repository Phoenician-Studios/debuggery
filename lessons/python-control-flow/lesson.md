## conditions

```python
degrees = 3

if degrees < 0:
    print("Freezing")
elif degrees < 10:
    print("Cold")
else:
    print("Mild")

advice = "Take a coat" if degrees < 5 else "You'll be fine"
print(advice)
```

```output
Cold
Take a coat
```

The indentation is part of the language. It says which lines belong to the `if`, and the convention is four spaces.

The line that sets `advice` uses a **conditional expression**, which picks one of two values. It suits a short choice like this one. For anything longer, an `if` is easier to read.

## combining

```python
def greet(name):
    if name is not None and name.strip() != "":
        return f"Hello, {name}"
    return "Hello"


print(greet("Ana"))
print(greet(None))
```

```output
Hello, Ana
Hello
```

`and`, `or` and `not` are written as words. In the second call, `name` is `None`, so `name.strip()` never runs and can't raise an error.

Comparisons can be chained, as in `0 <= age < 18`.

## truth

```python
unread = 0

print(f"{unread} unread" if unread else "We could not load this")
print(f"{unread} unread" if unread is not None else "We could not load this")
```

```output
We could not load this
0 unread
```

Python accepts any value as a condition. `False`, `None`, zero and everything empty, such as `""` and `[]`, count as false. They're called **falsy**, and all other values are **truthy**. The first condition therefore treats 0 as a missing answer.

`if names:` is still the usual way to ask whether a list has anything in it, because an empty list is what you're asking about.

## choosing

```python
def hours(day):
    match day:
        case "Saturday" | "Sunday":
            return "10 to 4"
        case "Holiday":
            return "closed"
        case _:
            return "9 to 6"


print(hours("Sunday"), hours("Holiday"), hours("Friday"), sep=", ")
```

```output
10 to 4, closed, 9 to 6
```

`match` runs the first case that fits, and only that one. `_` fits everything, so it goes last.

A case is more than a value to compare with. It's a **pattern**, which describes what the value looks like and can give its parts a name. In a text adventure, the player types commands such as "go north" or "take rope lamp":

```python
def answer(command):
    match command.split():
        case ["go", ("north" | "south") as direction]:
            return f"You walk {direction}"
        case ["take", *things]:
            return f"You pick up {len(things)} things"
        case _:
            return "I don't understand"


print(answer("go north"))
print(answer("take rope lamp"))
print(answer("sing"))
```

```output
You walk north
You pick up 2 things
I don't understand
```

The first pattern fits a list of two words, where the first is "go" and the second is one of two directions. `*things` stands for any number of words.

## loops

```python
trees = ["oak", "birch", "ash"]
for tree in trees:
    print(tree)

for position, tree in enumerate(trees):
    print(position, tree)

stock = 20
days = 0
while stock > 0:
    stock -= 6
    days += 1
print(f"Empty after {days} days")
```

```output
oak
birch
ash
0 oak
1 birch
2 ash
Empty after 4 days
```

`enumerate` adds the position to each item, and `zip` goes through two lists together.

To count without a list, use `range`. `range(3)` gives 0, 1 and 2, because the end is never included, and `range(2, 10, 3)` gives 2, 5 and 8.

## removing

```python
scores = [2, 4, 9, 7]
for score in scores:
    if score < 5:
        scores.remove(score)
print(scores)

scores = [2, 4, 9, 7]
print([score for score in scores if score >= 5])
```

```output
[4, 9, 7]
[9, 7]
```

The loop left a 4 behind, and Python raised no error. After 2 was removed, 4 moved to the first position. The loop went on with the second one, so it never looked at the 4.

The comprehension builds a new list with the items to keep, so there's nothing to skip.

## explaining

<details>
<summary>What a good answer covers</summary>

- Removing an item moves all of the later ones forward by one place.
- The loop goes on to the next position, so it skips the item that has just moved into the current one.
- Python raises no error for a list, so the mistake only shows in the result.
- Build a new list with the items to keep, with a comprehension.

</details>
