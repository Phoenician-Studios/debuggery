> A **class** is a blueprint for a kind of object: it says which data each object holds, in its **fields**, and what the object can do, in its **methods**. An **object** is one instance of a class, created with `new`.

A class keeps data and the rules about that data in the same place. If the balance of an account is a plain number that any code can change, then every piece of that code has to remember that a deposit can't be negative. If the account is a class with a `deposit` method, the rule exists once, and nobody can get around it.

That's what this class does:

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

`Account(String owner)` is the **constructor**, which sets up a new object. `this` refers to the object that the code is running for, so `this.owner` is the field and `owner` is the parameter. Each object has its own `cents`, which is why Ana's deposit doesn't affect Bo.

Two accounts with the same owner and amount aren't equal, unless the class says so by overriding `equals`. The lesson on [== and equals](/#/lessons/java-equality) shows how.

## Who can see what

An access modifier says which code can use a field, a method or a class:

| Keyword     | Can be used by                               |
| ----------- | -------------------------------------------- |
| `private`   | The class itself                             |
| nothing     | Classes in the same package                  |
| `protected` | The same package, and classes that extend it |
| `public`    | Everyone                                     |

Make fields `private`, and give everything else the narrowest access that works. Whatever you make public, other people will use, and from then on you can't change it without breaking their code. Because `cents` is private, `deposit` is the only way to change it, and that method can refuse a bad amount.

## Interfaces

An **interface** lists methods without saying how they work, and a class that `implements` it has to provide them. It lets you write code against what an object can do, so that the same code works with every class that can do it, including ones that somebody adds later. A class can implement as many interfaces as you like.

In this example, `Square` and `Circle` work out their areas differently. (They're records, a short way to write a class that only holds data.)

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

The loop only knows that it has a `Shape`. While the program runs, Java looks at the actual object and calls the `area` method of its class, which is called **dynamic dispatch**. If you add a `Triangle` tomorrow, the loop stays as it is.

An interface can also contain a `default` method, which has code in it, so that you can add a method later without breaking every class that implements the interface. What an interface can't have is fields that belong to an object.

## Extending a class

A class can also `extend` one other class. It inherits that class's fields and methods, and it can replace a method with its own version, which is called **overriding**. A rooster, for example, wakes you just as an alarm does, with a different sound:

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

`ring` was inherited from `Alarm`, and it called the `sound` of `Rooster`, because dynamic dispatch works here too. `@Override` makes the compiler check that you're really replacing something. Without it, a typo in the name would silently create a new method.

Use `extends` sparingly. A child class depends on how its parent works inside, so a harmless-looking change to the parent can break every child. Extend only when the child really is a kind of the parent. If a class only needs another one's help, give it a field of that type and call its methods, which is known as **composition over inheritance**.

## The four ideas of object-oriented programming

Interviewers often ask for these by name, and the examples above show all four:

- **Encapsulation:** an object keeps its data private and controls how it changes, as `Account` does.
- **Abstraction:** code depends on what something does and leaves out how, as the loop does with `Shape`.
- **Inheritance:** a class takes over the fields and methods of another, as `Rooster` does.
- **Polymorphism:** the same call does different things, depending on the object, as `shape.area()` does.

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
