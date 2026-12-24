> A **class** describes a kind of object: the data it holds, called attributes, and what it can do, its methods. An **object** is one instance of a class, created by calling the class like a function.

```python
class Account:
    def __init__(self, owner):
        self.owner = owner
        self._cents = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit something")
        self._cents += amount

    def summary(self):
        return f"{self.owner} has {self._cents} cents"


ana = Account("Ana")
bo = Account("Bo")
ana.deposit(500)
print(ana.summary())
print(bo.summary())
```

```output
Ana has 500 cents
Bo has 0 cents
```

`__init__` sets up a new object. `self` is the object the method was called on. Python passes it for you, so `ana.deposit(500)` runs `Account.deposit(ana, 500)`, and you have to write it as the first parameter.

Two accounts with the same owner and amount aren't equal, unless the class says so by defining `__eq__`.

Python has no `private`. An underscore at the start, as in `_cents`, tells other people not to touch it, and nothing stops them.

## Attributes of the class

An attribute written directly in the class is shared by all its objects. That suits a constant. With a list, it's a bug.

```python
class Team:
    members = []

    def join(self, name):
        self.members.append(name)


red, blue = Team(), Team()
red.join("Ana")
print(blue.members)
```

```output
['Ana']
```

Set `self.members = []` in `__init__`, and every team has its own list.

## Inheritance

A class can take over the methods of another and replace some of them, which is called overriding. `super()` calls the parent's version.

```python
class Alarm:
    def __init__(self, sound="beep"):
        self.sound = sound

    def ring(self):
        return f"{self.sound} {self.sound}"


class LoudAlarm(Alarm):
    def ring(self):
        return super().ring().upper()


print(LoudAlarm().ring())
```

```output
BEEP BEEP
```

Use it sparingly, because a change to the parent can break every child. If a class only needs another one's help, give it an attribute of that type. This is known as composition over inheritance.

## Duck typing

Python doesn't check what class an object has before it calls a method. Any object with the right method will do. This is **duck typing**: if it walks like a duck and quacks like a duck, it's treated as a duck.

```python
from dataclasses import dataclass
from math import pi


@dataclass
class Square:
    side: float

    def area(self):
        return self.side**2


@dataclass
class Circle:
    radius: float

    def area(self):
        return pi * self.radius**2


for shape in [Square(2), Circle(1)]:
    print(shape, f"{shape.area():.2f}")

print(Square(2) == Square(2))
```

```output
Square(side=2) 4.00
Circle(radius=1) 3.14
True
```

In Java, both classes would have to implement the same interface. In Python you can describe one for a type checker, with `Protocol`.

`@dataclass` writes `__init__`, a readable way to print the object, and `==` for you. Without it, two objects are only equal if they're the same object.

## The four ideas of object-oriented programming

- **Encapsulation:** an object looks after its own data. `Account` does, by agreement.
- **Abstraction:** code depends on what something does, not on how. The loop only needs `area`.
- **Inheritance:** a class takes over the attributes and methods of another. `LoudAlarm` does.
- **Polymorphism:** the same call does different things, depending on the object. `shape.area()` is an example.

## Explain it

Answer out loud before you open the points: **what is duck typing, and what do you give up compared with interfaces in Java?**

<details>
<summary>What a good answer covers</summary>

- Python looks for the method when the call runs. The object's class doesn't matter.
- So classes work together without a shared parent, which also makes it easy to pass a stand-in in a test.
- A missing or misspelled method only shows up as an `AttributeError` when that line runs. Java's compiler finds it beforehand.
- Type hints with a `Protocol` bring most of that check back, if you run a type checker.

</details>
