## account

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

The data that an object holds is in its **fields**. `new` creates an object and runs the **constructor**, `Account(String owner)`, which sets it up. `this` refers to the object that the code is running for, so `this.owner` is the field and `owner` is the parameter.

## private

An access modifier says which code can use a field, a method or a class:

| Keyword     | Can be used by                               |
| ----------- | -------------------------------------------- |
| `private`   | The class itself                             |
| nothing     | Classes in the same package                  |
| `protected` | The same package, and classes that extend it |
| `public`    | Everyone                                     |

Access without a keyword is called **package-private**. Make fields `private`, and give everything else the narrowest access that works. Whatever you make public, other people will use, and from then on you can't change it without breaking their code.

## static

```java
class Route {
    static final double KM_PER_MILE = 1.609344;
    final double miles;

    Route(double miles) {
        this.miles = miles;
    }

    double kilometers() {
        return toKilometers(miles);
    }

    static double toKilometers(double miles) {
        return miles * KM_PER_MILE;
    }
}

void main() {
    IO.println(new Route(50).kilometers());
    IO.println(Route.toKilometers(10));
}
```

```output
80.4672
16.09344
```

An ordinary method, also called an instance method, works on one object and can use its fields. A `static` method belongs to the class. It isn't called on an object, so there's no `this`, and it can't use an instance field unless it's given an object.

`KM_PER_MILE` is harmless, since it never changes. Be careful with static fields that do. There's only one of each, shared by the whole program and all of its threads, so one test or one request can affect another.

## interfaces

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

An **interface** lists methods without saying how they work, and a class that `implements` it has to provide them. `Square` and `Circle` are records, a short way to write a class that only holds data.

While the program runs, Java looks at the actual object and calls the `area` method of its class, which is called **dynamic dispatch**.

A class can implement as many interfaces as you like. An interface can also contain a `default` method, which has code in it, so you can add a method later without breaking every class that implements the interface. What an interface can't have is fields that belong to an object.

## inheritance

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
    IO.println(new Alarm().ring());
    IO.println(new Rooster().ring());
}
```

```output
beep beep
cock-a-doodle-doo cock-a-doodle-doo
```

`@Override` makes the compiler check that you're really replacing something. Without it, a typo in the name would silently create a new method.

A class can extend only one other class. Its constructor calls the parent's with `super(...)`, which you have to write yourself if the parent's constructor needs arguments.

## data

```java
record Film(String title, int minutes) {}

void main() {
    var film = new Film("Harbor", 96);
    var longer = new Film(film.title(), 120);

    IO.println(film.minutes() + " " + longer.minutes());
    IO.println(film);
}
```

```output
96 120
Film[title=Harbor, minutes=96]
```

A **record** needs a single line. Java writes the constructor, a method that reads each field, and a readable way to print the object. The fields of a record are `final`, so for a different length you create a new film. [Records and sealed types](/lessons/java-records-and-sealed-types) has more on them.

## comparing

```java
class Seat {
    final int number;

    Seat(int number) {
        this.number = number;
    }
}

record Film(String title, int minutes) {}

void main() {
    IO.println(new Seat(7).equals(new Seat(7)));
    IO.println(new Film("Harbor", 96).equals(new Film("Harbor", 96)));
}
```

```output
false
true
```

Two objects of an ordinary class are only equal if they're the same object, unless the class overrides `equals`. A record compares its fields without any work from you. The lesson on [== and equals](/lessons/java-equality) shows how to write `equals`, and why `hashCode` has to go with it.

## explaining

Answer out loud before you open the points: **what's the difference between an interface and a class you extend, and when would you use each?**

<details>
<summary>What a good answer covers</summary>

- An interface says what a class can do. Extending a class also takes over how it does it, including its fields.
- A class can implement many interfaces, and extend only one class.
- Interfaces can have `default` methods with code in them, but they can't hold data that belongs to an object.
- Use an interface when several classes should be interchangeable. Extend only when the child really is a kind of the parent.
- To reuse code, a field of that type is usually better than extending.

</details>
