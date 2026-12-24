> A **class** describes a kind of object: the data it holds, called fields, and what it can do, its methods. An **object** is one instance of a class, created with `new`.

```java
class Account {
    private final String owner;
    private int cents;

    Account(String owner) {
        this.owner = owner;
    }

    void deposit(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("Deposit something");
        cents += amount;
    }

    String summary() {
        return owner + " has " + cents + " cents";
    }
}

void main() {
    var ana = new Account("Ana");
    var bo = new Account("Bo");
    ana.deposit(500);
    IO.println(ana.summary());
    IO.println(bo.summary());
}
```

```output
Ana has 500 cents
Bo has 0 cents
```

`Account(String owner)` is the constructor, which sets up a new object. `this` is the object the code is running for. Each object has its own `cents`.

Two accounts with the same owner and amount aren't equal, unless the class says so by overriding `equals`. [== and equals](/#/lessons/java-equality) shows how.

## Who can see what

| Keyword     | Can be used by                               |
| ----------- | -------------------------------------------- |
| `private`   | The class itself                             |
| nothing     | Classes in the same package                  |
| `protected` | The same package, and classes that extend it |
| `public`    | Everyone                                     |

Start with `private` fields. Because `cents` is private, the only way to change it is `deposit`, and that method can refuse a bad amount.

## Interfaces

An **interface** lists methods without saying how they work. A class that `implements` it has to provide them. Code that uses the interface works with every class that does.

```java
interface Shape {
    double area();
}

record Square(double side) implements Shape {
    public double area() {
        return side * side;
    }
}

record Circle(double radius) implements Shape {
    public double area() {
        return Math.PI * radius * radius;
    }
}

void main() {
    List<Shape> shapes = List.of(new Square(2), new Circle(1));
    for (Shape shape : shapes) {
        IO.println("%.2f".formatted(shape.area()));
    }
}
```

```output
4.00
3.14
```

The loop doesn't know which shape it has. Java picks the right `area` for each object while the program runs, which is called dynamic dispatch. (A record is a short way to write a class that only holds data.)

## Extending a class

A class can also `extend` one other class. It gets that class's methods, and can replace them, which is called overriding.

```java
class Alarm {
    String sound() {
        return "beep";
    }

    String ring() {
        return sound() + " " + sound();
    }
}

class Rooster extends Alarm {
    @Override
    String sound() {
        return "cock-a-doodle-doo";
    }
}

void main() {
    Alarm alarm = new Rooster();
    IO.println(alarm.ring());
}
```

```output
cock-a-doodle-doo cock-a-doodle-doo
```

`@Override` makes the compiler check that you really replace something. Use `extends` sparingly, because a change to the parent can break every child. If a class only needs another one's help, give it a field of that type. This is known as composition over inheritance.

## The four ideas of object-oriented programming

- **Encapsulation:** an object keeps its data private and controls how it changes. `Account` does this.
- **Abstraction:** code depends on what something does, not on how. `Shape` is one.
- **Inheritance:** a class takes over the fields and methods of another. `Rooster` does.
- **Polymorphism:** the same call does different things, depending on the object. `shape.area()` is an example.

## Explain it

Answer out loud before you open the points: **what's the difference between an interface and a class you extend, and when would you use each?**

<details>
<summary>What a good answer covers</summary>

- An interface says what a class can do. Extending a class also takes over how it does it, including its fields.
- A class can implement many interfaces, and extend only one class.
- Interfaces can have `default` methods with code in them, but they can't hold data that belongs to an object.
- Use an interface when several classes should be interchangeable. Extend only when the child really is a kind of the parent.
- To reuse code, a field of that type is usually better than extending.

</details>
