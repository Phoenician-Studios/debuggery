## immutable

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

## operations

```python
line = "oak,birch,ash"

print(len(line), line[0], line[-1])
print(line[4:9])
print("ash" in line, line.index("ash"))
print(line.replace(",", " and "))

trees = line.split(",")
print(trees)
print(" / ".join(trees))
```

```output
13 o h
birch
True 10
oak and birch and ash
['oak', 'birch', 'ash']
oak / birch / ash
```

`line[4:9]` is a **slice**. Leave out one of the two positions to go all the way, as in `line[4:]`. A negative position counts from the end.

`join` is a method of the separator and not of the list, which looks backward at first. The reason is that it works with anything you can loop over, so it can't belong to `list` alone.

Single and double quotes mean the same. Python has no separate type for one character, so `"oak"[0]` is a string of length 1.

## formatting

```python
tree = "birch"
height = 14.257
seeds = 1234567

print(f"The {tree} is {height:.1f} m tall")
print(f"It dropped {seeds:,} seeds, and {0.183:.0%} of them sprouted")
print(f"{height * 2 = }")
```

```output
The birch is 14.3 m tall
It dropped 1,234,567 seeds, and 18% of them sprouted
height * 2 = 28.514
```

A string with an `f` before its quotes is an **f-string**. You can put any expression between the curly braces, and say how to format it after a colon. `.1f` means one digit after the point, `,` separates the thousands, and `.0%` turns a fraction into a percentage. The `=` in the last line prints the expression in front of its value, which helps while you're debugging.

Three quotes, `"""`, start a string that can go over several lines. People also use them for a **docstring**, the text at the top of a function that says what it does.

## comparing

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

Don't compare strings with `is`. It asks whether both are the same object in memory. Python reuses some strings, so `is` can work in your tests and fail later with another one.

## sorting

```python
names = ["Zoe", "ana", "Émile"]

print(sorted(names))
print(sorted(names, key=str.casefold))
```

```output
['Zoe', 'ana', 'Émile']
['ana', 'Zoe', 'Émile']
```

With `key=str.casefold`, uppercase and lowercase letters no longer matter, but É still comes after Z. To sort by the rules of a language, use `locale.strxfrm` as the key, after choosing the language with `locale.setlocale`.

## converting

```python
print(int(" 41 ") + 1)

try:
    int("forty")
except ValueError as error:
    print("ValueError:", error)
```

```output
42
ValueError: invalid literal for int() with base 10: 'forty'
```

`int` ignores spaces around a number, and raises a `ValueError` for text that isn't a whole number, including an empty string. If a person typed the text, expect that to happen, and catch the error where you can ask them again. `float` does the same for numbers with a fraction.

## building

```python
steps = []
for number in range(1, 6):
    steps.append(f"step {number}")
print(", ".join(steps))
```

```output
step 1, step 2, step 3, step 4, step 5
```

`join` also puts the separators in the right places, without an extra one at the end. `text += part` looks simpler, and Python can sometimes avoid the copy, but you can't rely on that.

## length

```python
message = "hi👍"
flag = "🇵🇹"

print(len(message))
print(len(flag))
```

```output
3
2
```

`len` counts Unicode code points. The thumb is one code point, so Python counts it once. The flag consists of two, one for each letter of the country's code.

To split a string into what people see as characters, use `unicodedata.iter_graphemes`, which is new in Python 3.15.

## explaining

<details>
<summary>What a good answer covers</summary>

- No method changes a string. `upper` and the others return a new one, so you have to store the result.
- That makes a string safe to share, and it can be a key in a dictionary.
- Adding to a string in a loop can copy all of the text so far on every round, which is O(n²) work.
- Collecting the pieces in a list and calling `join` once is O(n).

</details>
