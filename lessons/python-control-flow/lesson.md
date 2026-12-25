> A **condition** is an expression that decides which code runs. A **loop** runs the same code repeatedly, for as long as a condition holds or once for each item in a collection.

Python keeps both very short. Any value can be a condition, a loop hands you the items instead of positions, and indentation takes the place of braces. The bugs come from the same shortcuts: a 0 that's treated as if it were missing, or a list that changes while a loop goes through it.

This program describes the weather. Python tries the conditions from top to bottom, runs the first block whose condition holds, and skips the rest:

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

The indentation is part of the language. It says which lines belong to the `if`, and the convention is four spaces. The line that sets `advice` uses a **conditional expression**, which picks one of two values. It suits a short choice like this one.

`and`, `or` and `not` are written as words. `and` and `or` stop as soon as the answer is known, so in `user and user.name`, the second part is only reached if there's a user. Comparisons can be chained, as in `0 <= age < 18`.

## Truthy and falsy

When a value is used as a condition, `False`, `None`, zero and everything empty count as false. They're called **falsy**, and all other values are **truthy**:

```python
for value in [0, "", [], None, "0", [0]]:
    print(repr(value), "is", "truthy" if value else "falsy")
```

```output
0 is falsy
'' is falsy
[] is falsy
None is falsy
'0' is truthy
[0] is truthy
```

`if names:` is the usual way to ask whether a list has anything in it. Be careful when 0 is a real answer. If `discount` is `None` until somebody sets it, `if discount:` treats a discount of 0 as if nobody had. Write `if discount is not None:` instead.

## Loops

A `for` loop goes through a collection. A `while` loop is for when you don't know beforehand how often it has to run. This program uses both to look at some trees, and at a feeder that a bird empties by 6 grams a day:

```python
trees = ["oak", "birch", "ash"]
for tree in trees:
    print(tree)

for position, tree in enumerate(trees, start=1):
    print(f"{position}. {tree}")

print(list(range(3)), list(range(2, 10, 3)))

grams = 20
days = 0
while grams > 0:
    grams -= 6
    days += 1
print(f"Empty after {days} days")
```

```output
oak
birch
ash
1. oak
2. birch
3. ash
[0, 1, 2] [2, 5, 8]
Empty after 4 days
```

- **`for`** hands you the items themselves, so there's no position to get wrong.
- **`enumerate`** adds the position when you need it, and **`zip`** goes through two lists together.
- **`range(3)`** counts 0, 1 and 2. The end is never included, so `range(len(trees))` gives exactly the positions of a list.
- **`while`** needs something in its block that ends it. If you forget to change `grams`, the loop runs forever.

`break` leaves a loop early, and `continue` goes on with the next round.

## match

`match` compares a value with patterns and runs the first case that fits. A pattern describes what the value looks like, and can give its parts a name. In a text adventure, the player types commands such as "go north" or "take rope lamp":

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

The first pattern fits a list of two words, where the first is "go" and the second is one of two directions. `*things` stands for any number of words. `_` fits everything, so it goes last. Only one case runs, and there's no `break` to forget as in other languages.

If you only compare a value with a few constants, `if` and `elif` do the same job.

## Changing a list while you loop over it

This program should remove all scores below 5. The first attempt takes them out of the list that it's looping over:

```python
scores = [2, 4, 9, 7]
for score in scores:
    if score < 5:
        scores.remove(score)
print(scores)

scores = [2, 4, 9, 7]
passed = [score for score in scores if score >= 5]
print(passed)
```

```output
[4, 9, 7]
[9, 7]
```

The 4 is still there, and Python raised no error. After 2 was removed, all the others moved forward by one, so 4 was now in the first position. The loop went on with the second, and never looked at it. Build a new list with the items that you want to keep, as in the second attempt.
