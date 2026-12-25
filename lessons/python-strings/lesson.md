> A **string** is a sequence of characters. In Python its type is `str`, and it's **immutable**, which means that no method can change it. Methods that seem to, such as `upper`, return a new string.

Forgetting the second part is an easy mistake to make, because the code looks right and raises no error. This program removes the spaces around a street name that somebody typed into a form. It takes two attempts:

```python
name = "  Mill Lane "
name.strip()
print(f"[{name}]")

name = name.strip()
print(f"[{name}]")
```

```output
[  Mill Lane ]
[Mill Lane]
```

The first call to `strip` returned a clean string, but nothing kept it. Whenever you call a method on a string, do something with the result.

Single and double quotes mean the same. Python has no separate type for one character, so `"oak"[0]` is a string of length 1.

## The operations you'll use most

A line from a file with the names of three trees is enough to show them:

```python
line = "oak,birch,ash"

print(len(line), line[0], line[-1])
print(line[4:9])
print("ash" in line)
print(line.replace(",", " and "))

trees = line.split(",")
print(trees)
print(" / ".join(trees))
```

```output
13 o h
birch
True
oak and birch and ash
['oak', 'birch', 'ash']
oak / birch / ash
```

Positions start at 0, and a negative one counts from the end. `line[4:9]` is a **slice**: it starts at position 4 and stops before position 9. Leave out one of the two to go all the way, as in `line[4:]`.

`join` is a method of the separator and not of the list, which looks backward at first. The reason is that it works with anything you can loop over, so it can't belong to `list` alone.

## f-strings

Put an `f` before the quotes, and you can write any expression in curly braces. After a colon, you say how to format it. Here are a tree that has been measured and the seeds that came from it:

```python
tree = "birch"
height = 14.257

print(f"The {tree} is {height:.1f} m tall")
print(f"{1234567:,} seeds, and {0.183:.0%} of them sprouted")
print(f"{height * 2 = }")
```

```output
The birch is 14.3 m tall
1,234,567 seeds, and 18% of them sprouted
height * 2 = 28.514
```

`.1f` means one digit after the point, `,` separates the thousands, and `.0%` turns a fraction into a percentage. The `=` in the last line prints the expression in front of its value, which saves typing while you're debugging.

## Comparing

`==` compares two strings character by character, and an uppercase letter isn't the same as a lowercase one. If that difference doesn't matter, as with an answer in a quiz, convert both sides first:

```python
answer = "OAK"
print(answer == "oak")
print(answer.casefold() == "oak".casefold())
```

```output
False
True
```

`casefold` is made for comparing. `lower` works for English, but it leaves some letters of other languages as they are, such as the German ß, which `casefold` turns into "ss".

Don't compare strings with `is`. It asks whether both are the same object in memory. Python reuses some short strings, so `is` can work in your tests and fail later with a longer one.

## Building a long string

When you build a string in a loop, collect the parts in a list and call `join` once at the end:

```python
steps = []
for number in range(1, 6):
    steps.append(f"step {number}")
print(", ".join(steps))
```

```output
step 1, step 2, step 3, step 4, step 5
```

Adding to a string with `text += part` looks simpler. But a string can't change, so Python may have to copy everything you have so far each time around the loop. For n parts, that's O(n²) work, and `join` does it in O(n).

Three quotes, `"""`, start a string that can go over several lines. People also use them for a **docstring**, the text at the top of a function that says what it does.
