> A **condition** is an expression that counts as true or false, and it decides which code runs. A **loop** runs the same code again, for as long as a condition is true or once for each item in a collection.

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

The indentation is part of the language. It says which lines belong to the `if`, and the usual step is four spaces.

## Truthy and falsy

Any value can be a condition. `False`, `None`, zero and anything empty count as false, and are called **falsy**. Everything else is **truthy**.

```python
for value in [0, "", [], None, "0", [0]]:
    print(repr(value), bool(value))
```

```output
0 False
'' False
[] False
None False
'0' True
[0] True
```

`if names:` is the usual way to ask whether a list has anything in it. Be careful when 0 is a real answer: `if count:` skips it, and `if count is not None:` doesn't.

`and`, `or` and `not` are written as words. `and` and `or` stop as soon as the answer is known, and comparisons can be chained, as in `0 <= age < 18`.

## Loops

```python
trees = ["oak", "birch", "ash"]

for tree in trees:
    print(tree, end=" ")
print()

for position, tree in enumerate(trees, start=1):
    print(f"{position}={tree}", end=" ")
print()

print(list(range(3)), list(range(2, 10, 3)))

stock, days = 20, 0
while stock > 0:
    stock -= 6
    days += 1
print(f"Empty after {days} days")
```

```output
oak birch ash
1=oak 2=birch 3=ash
[0, 1, 2] [2, 5, 8]
Empty after 4 days
```

- A **for** loop goes over the items themselves. There's no counter to get wrong.
- `enumerate` adds the position, and `zip` goes over two lists together.
- `range(3)` gives 0, 1 and 2. The end is never included.
- A **while** loop is for when you don't know beforehand how often it will run.

`break` leaves the loop, and `continue` goes on with the next round.

## match

`match` compares a value with patterns, from top to bottom, and runs the first case that fits. A pattern can also look inside the value and give its parts a name.

```python
def describe(command):
    match command.split():
        case ["go", ("north" | "south") as way]:
            return f"Walking {way}"
        case ["take", *things]:
            return f"Picking up {len(things)} things"
        case _:
            return "I don't understand"


print(describe("go north"))
print(describe("take rope lamp"))
print(describe("sing"))
```

```output
Walking north
Picking up 2 things
I don't understand
```

There's no `break` to forget, because only one case runs. `_` fits everything.

## Changing a list while you loop over it

Removing an item moves the rest forward, and the loop skips one. Python gives no error, so build a new list instead.

```python
scores = [2, 4, 9, 7]
for score in scores:
    if score < 5:
        scores.remove(score)
print(scores)

scores = [2, 4, 9, 7]
scores = [score for score in scores if score >= 5]
print(scores)
```

```output
[4, 9, 7]
[9, 7]
```
