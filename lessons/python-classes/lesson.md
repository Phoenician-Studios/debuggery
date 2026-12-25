> A **class** is a template for objects. It defines the data that each object holds, called **attributes**, and what it can do, called **methods**. An **object** is one instance of a class.

You could keep the data in dictionaries and pass them to functions. That works until several places change the same data, and each has to remember the rules, such as that nobody can deposit a negative amount. A class puts the data and its rules in one place.

This class is an account at a bank. It counts money in whole cents, because a `float` can't store most fractions exactly:

```python
class Account:
    def __init__(self, owner):
        self.owner = owner
        self._cents = 0

    def deposit(self, cents):
        if cents <= 0:
            raise ValueError("A deposit has to be more than 0")
        self._cents += cents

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

Calling the class creates an object, and Python runs `__init__` to set it up. `self` is the object that the method was called on. Python passes it for you: `ana.deposit(500)` runs `Account.deposit(ana, 500)`. That's why every method has `self` as its first parameter.

Python has no `private`. The underscore in `_cents` tells other people not to use the attribute from outside, and nothing stops them. It's a convention that most teams take seriously, because someone who writes to `_cents` goes around the check in `deposit`. With two underscores, Python renames the attribute: `__cents` in `Account` becomes `_Account__cents`. This is called **name mangling**. It keeps a subclass from using the same name by accident, and it doesn't make anything private.

## Attributes of the class

An attribute that you write directly in the class belongs to the class, and all its objects share it. That's fine for a constant. For a list, it's a bug:

```python
class Team:
    members = []

    def join(self, name):
        self.members.append(name)


red = Team()
blue = Team()
red.join("Ana")
print("Blue team:", blue.members)
```

```output
Blue team: ['Ana']
```

Ana joined the red team and is in both, because there's only one list. Create it in `__init__`, and every team gets its own:

```python
class Team:
    def __init__(self):
        self.members = []

    def join(self, name):
        self.members.append(name)


red = Team()
blue = Team()
red.join("Ana")
print("Blue team:", blue.members)
```

```output
Blue team: []
```

## Inheritance

A class can take over the attributes and methods of another one, which is called **inheritance**. It can also replace a method, which is called **overriding**. `super()` calls the version of the parent. Here a loud alarm rings like any other, only in capitals:

```python
class Alarm:
    def __init__(self, sound="beep"):
        self.sound = sound

    def ring(self):
        return f"{self.sound} {self.sound}"


class LoudAlarm(Alarm):
    def ring(self):
        return super().ring().upper()


print(Alarm().ring())
print(LoudAlarm().ring())
```

```output
beep beep
BEEP BEEP
```

Use inheritance sparingly. A child depends on how its parent works inside, so a change to `Alarm` can break every class that inherits from it. If a class only needs the help of another one, give it an attribute of that type instead. This is known as **composition over inheritance**.

## Duck typing

When you call a method, Python looks for it on the object at that moment. It doesn't matter which class the object has. This is called **duck typing**: if it walks like a duck and quacks like a duck, it's treated as a duck. These two shapes have nothing in common except a method called `area`, and the loop needs nothing more:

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
    print(shape, f"has an area of {shape.area():.2f}")

print(Square(2) == Square(2))
```

```output
Square(side=2) has an area of 4.00
Circle(radius=1) has an area of 3.14
True
```

That also makes testing easy, because a test can pass any object that has the right method.

In Java, both classes would have to implement the same interface, and the compiler would check it. In Python, a class without `area` fails with an `AttributeError` when the loop gets to it. To find that earlier, describe the interface with a `Protocol` and run a type checker.

`@dataclass` saves you from writing the same code for each class. It adds `__init__`, a readable way to print the object, and `==`. Without it, two objects are only equal if they're the same object, or if you define `__eq__` yourself.

## The four ideas of object-oriented programming

Interviewers like to ask for these by name, together with an example:

- **Encapsulation** means that an object looks after its own data. `Account` does, because deposits go through a method that checks them.
- **Abstraction** means that code depends on what something does, and not on how. The loop over the shapes only needs `area`.
- **Inheritance** means that a class takes over the attributes and methods of another, as `LoudAlarm` does.
- **Polymorphism** means that the same call does different things, depending on the object. `shape.area()` calculates a square's area one way and a circle's another.

## Explain it

Answer out loud before you open the points: **what is duck typing, and what do you give up compared with interfaces in Java?**

<details>
<summary>What a good answer covers</summary>

- Python looks for the method when the call runs. The object's class doesn't matter.
- So classes work together without a shared parent, which also makes it easy to pass a stand-in in a test.
- A missing or misspelled method only shows up as an `AttributeError` when that line runs. Java's compiler finds it beforehand.
- Type hints with a `Protocol` bring most of that check back, if you run a type checker.

</details>
