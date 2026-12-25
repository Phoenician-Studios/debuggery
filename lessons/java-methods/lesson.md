> A **method** is a named block of code that belongs to a class. It takes values called **parameters**, and it returns a value of the type that it declares, or nothing if that type is `void`.

A good method lets the reader skip its details. When you come across `withTip(4000, 15)`, the name tells you what happens, and you only open the method if you need to know how. It also gives a rule a single home, so when the rule changes, you change one place.

This one adds a tip to the bill in a restaurant. The amounts are in cents:

```java
int withTip(int bill, int percent) {
    return bill + bill * percent / 100;
}

void main() {
    IO.println(withTip(4000, 15));
}
```

```output
4600
```

The names in the declaration, `bill` and `percent`, are the parameters. The values that you pass, 4000 and 15, are the **arguments**. The method's name and its parameter types together are its **signature**, and no two methods in a class can have the same one.

## Overloading

Two methods in a class can share a name if their parameters differ. That's called **overloading**, and the compiler picks one of them by looking at the arguments.

Java has no default values for parameters, so overloading is how you make one optional. The shorter version calls the longer one and fills in the missing value, which keeps the actual work in a single place:

```java
String greet(String name) {
    return greet(name, "Hello");
}

String greet(String name, String greeting) {
    return greeting + ", " + name;
}

void main() {
    IO.println(greet("Ana"));
    IO.println(greet("Ana", "Welcome back"));
}
```

```output
Hello, Ana
Welcome back, Ana
```

If a method should accept any number of arguments, put three dots after the last type. This is called **varargs**, and inside the method the arguments arrive as an array. In this example, a table in a restaurant can order as many dishes as it likes:

```java
String order(int table, String... dishes) {
    return "Table " + table + ": " + String.join(" and ", dishes);
}

void main() {
    IO.println(order(4, "soup", "bread"));
}
```

```output
Table 4: soup and bread
```

## Java passes everything by value

When you call a method, each parameter receives a copy of the argument. For a primitive, that's a copy of the number. For an object, it's a copy of the reference, and both references lead to the same object. So a method can change the object that you gave it, but it can't make your variable refer to another one.

This method tries three changes, so that you can see which of them reach the caller:

```java
void change(int count, List<String> names) {
    count = 99;
    names.add("Bo");
    names = new ArrayList<>();
    names.add("Cy");
}

void main() {
    int count = 1;
    var names = new ArrayList<>(List.of("Ana"));
    change(count, names);
    IO.println(count + " " + names);
}
```

```output
1 [Ana, Bo]
```

- `count = 99` changed only the method's own copy, so the caller still has 1.
- `names.add("Bo")` changed the list that both sides refer to, so the caller sees Bo.
- `names = new ArrayList<>()` made the method's own copy refer to a new list. Cy went into that one, and the caller never sees it.

This is a popular interview question, and "objects are passed by reference" is the wrong answer. If it were true, the caller's list would have been replaced. It matters in daily work too: when you pass a list to a method, that method can change it, so say so in its name or its documentation, or don't do it.

## Passing a method to a method

Sometimes the part that varies isn't a value but a piece of behavior: how to sort, which items to keep, what to do when a button is pressed. You can pass such a piece of code as a **lambda**. The parameter's type has to be a **functional interface**, which is an interface with exactly one abstract method, and the lambda supplies that method.

Here, `twice` applies whatever change it's given two times:

```java
String twice(String text, UnaryOperator<String> change) {
    return change.apply(change.apply(text));
}

void main() {
    IO.println(twice("hey", text -> text + "!"));
    IO.println(twice("  oak ", String::strip));
}
```

```output
hey!!
oak
```

`String::strip` is a **method reference**, a shorter way to write `text -> text.strip()`. [Streams](/lessons/java-streams) are built on this idea.

## static

An ordinary method, also called an instance method, works on one object and can use its fields. A `static` method belongs to the class itself. It isn't called on an object, so there's no `this`, and it can't use an instance field unless it's given an object.

In this example, `kilometers` needs the length of a particular route, so it's an instance method. `toKilometers` works for any distance, so it can be static:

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

Make a method static when it needs nothing from the object. That doesn't promise that the result depends only on the arguments, because a static method can still use static fields. `KM_PER_MILE` is harmless, since it never changes. Be careful with static fields that do. There's only one of each, shared by the whole program and all of its threads, so one test or one request can affect another.

## Explain it

Answer out loud before you open the points: **does Java pass objects by reference?**

<details>
<summary>What a good answer covers</summary>

- No. Java passes everything by value.
- For a primitive, the method gets a copy of the number.
- For an object, it gets a copy of the reference, and both references lead to the same object.
- So a method can change the object, and the caller sees that.
- It can't make the caller's variable refer to another object. Assigning to the parameter changes only the copy.

</details>
