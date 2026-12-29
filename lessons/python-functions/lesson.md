## calling

```python
def with_tip(cents, percent):
    return cents + cents * percent // 100


print(with_tip(4000, 15))
print(with_tip(4000, percent=15))
```

```output
4600
4600
```

You can pass an argument by position or by name. One that's passed by name is called a **keyword argument**. Use the name when the value alone doesn't say what it means, as with the 15 here.

A function without a `return` returns `None`.

## optional

```python
def with_tip(cents, percent=10):
    return cents + cents * percent // 100


print(with_tip(4000))
print(with_tip(4000, 15))
```

```output
4400
4600
```

`percent=10` is a **default argument**. Python evaluates it only once, when it runs the `def`, and uses the same object for every call. For a number that makes no difference. For a list it does, because a list can change. This function adds a name to a guest list, or starts a new one:

```python
def add_guest(name, guests=[]):
    guests.append(name)
    return guests


print("First party:", add_guest("Ana"))
print("Second party:", add_guest("Bo"))
```

```output
First party: ['Ana']
Second party: ['Ana', 'Bo']
```

Ana is on the list for the second party, although nobody invited her there. Both calls left out `guests`, so both used the list that was created with the function. Use `None` as the default, and create the list inside:

```python
def add_guest(name, guests=None):
    if guests is None:
        guests = []
    guests.append(name)
    return guests


print("First party:", add_guest("Ana"))
print("Second party:", add_guest("Bo"))
```

```output
First party: ['Ana']
Second party: ['Bo']
```

The same goes for every default that can change, such as a dictionary or a set.

## many

```python
def order(table, *dishes, **wishes):
    print(f"Table {table}:", dishes, wishes)


order(4, "soup", "bread", drink="water")

dishes = ["rice", "beans"]
order(7, *dishes)
```

```output
Table 4: ('soup', 'bread') {'drink': 'water'}
Table 7: ('rice', 'beans') {}
```

`*dishes` collects the extra arguments in a tuple, and `**wishes` collects the extra named ones in a dictionary. By convention, they're called `*args` and `**kwargs` when there's no better name.

In a call, a star does the opposite, and spreads a list out into separate arguments. You'll mostly see `*args, **kwargs` in code that passes everything on to another function, such as a [decorator](/lessons/python-decorators).

## changing

```python
def change(count, names):
    count = 99
    names.append("Bo")
    names = ["Cy"]


count = 1
names = ["Ana"]
change(count, names)
print(count, names)
```

```output
1 ['Ana', 'Bo']
```

## passing

People call this **pass by assignment**, or call by object reference. It means that a parameter is a new name for the object that the caller passed.

## values

```python
trees = [("oak", 21), ("birch", 14), ("ash", 18)]


def height(tree):
    return tree[1]


trees.sort(key=height)
print(trees)

trees.sort(key=lambda tree: tree[0])
print(trees)
```

```output
[('birch', 14), ('ash', 18), ('oak', 21)]
[('ash', 18), ('birch', 14), ('oak', 21)]
```

`sort` calls `key` once for each tree, and orders the trees by what it returns. A **lambda** is a small function without a name, limited to a single expression. Give a function a name with `def` as soon as it does more than that.

Pass `height`, not `height()`. With the parentheses, you call the function yourself, and pass on what it returned.

## outside

```python
discount = 10


def price(cents):
    return cents - cents * discount // 100


print(price(1000))
discount = 50
print(price(1000))
```

```output
900
500
```

## scope

A function can read a variable from the code around it, but an assignment inside the function creates a new local one. To assign to the outer one instead, you have to declare it with `global` or `nonlocal`, and it's usually better to return the value.

Reading the variable when the function runs, and not when it's created, is called **late binding**. It causes a bug when you create functions in a loop. A shop creates one for each of its three buttons, and each should return its size:

```python
buttons = [lambda: size for size in ["S", "M", "L"]]
print([click() for click in buttons])

buttons = [lambda size=size: size for size in ["S", "M", "L"]]
print([click() for click in buttons])
```

```output
['L', 'L', 'L']
['S', 'M', 'L']
```

The first three functions share one variable, `size`. By the time somebody calls them, the loop is done, and `size` is "L". In the second attempt, `size=size` stores the value as a default. Here it helps that a default is evaluated when the function is created, because each function gets the size of its own iteration.

## explaining

Answer out loud before you open the points: **what's wrong with `def add(item, items=[])`?**

<details>
<summary>What a good answer covers</summary>

- Python evaluates the default once, when it runs the `def`, and not on every call.
- So every call that leaves `items` out shares the same list, which still holds the items from earlier calls.
- Use `items=None`, and create the list inside the function.
- The same goes for every default that can change, such as a dictionary or a set.

</details>
