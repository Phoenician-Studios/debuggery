## creating

```java
void main() {
    String city = "Lisbon";
    int seats = 40;
    seats = seats + 10;

    IO.println("The theater in " + city + " has " + seats + " seats");
}
```

```output
The theater in Lisbon has 50 seats
```

In Java, you declare a variable with its type, its name and usually a first value. The type is fixed from then on, and the code won't compile if you assign a value of an incompatible type, such as text to an `int`.

If the type is obvious from the value, you can write `var` and let the compiler infer it, as in `var names = new ArrayList<String>()`.

The **scope** of a variable is the block where it's declared. Outside those braces, the variable doesn't exist.

## types

```java
void main() {
    String swimmer = "Ana";
    int laps = 40;
    double lapMeters = 12.5;
    boolean isFinished = true;

    if (isFinished) {
        IO.println(swimmer + " swam " + laps * lapMeters + " meters");
    }
}
```

```output
Ana swam 500.0 meters
```

Java has two kinds of type:

- A variable of a **primitive type** holds the value itself. There are eight primitive types, and the ones you'll use most are `int` and `long` for integers, which are whole numbers, `double` for numbers with a fraction, and `boolean` for true or false.
- A variable of a **reference type** holds a reference to an object. `String`, arrays and all classes are reference types. Two variables can refer to the same object, so a change made through one of them is visible through the other.

## reassigning

```java
void main() {
    final var trees = new ArrayList<>(List.of("oak"));
    // trees = new ArrayList<>(); doesn't compile

    trees.add("ash");
    IO.println(trees);
}
```

```output
[oak, ash]
```

A `final` variable can only be assigned once, and the compiler rejects a second assignment. You can use `final` on local variables, parameters and fields. A constant that belongs to a class is `static final`, and its name is written in capitals: `static final int MAX_SEATS = 50;`.

`final` has no effect on the object itself. If the list shouldn't change either, use the one that `List.of` returns, which is **unmodifiable**. Calling `add` on that list throws an `UnsupportedOperationException`.

## checking

```java
void main() {
    String age = "41";
    // int next = age + 1; doesn't compile

    int next = Integer.parseInt(age) + 1;
    IO.println(next);
}
```

```output
42
```

Java is statically typed. When one side of `+` is a `String`, the result is a `String` too, and the compiler won't assign that to an `int`. The mistake never reaches production. You still have to convert the text yourself, and `Integer.parseInt` throws a `NumberFormatException` if the text isn't an integer.

The compiler checks types, however, and not whether the result makes sense. `IO.println(age + 1)` compiles, because any value can be printed, and it prints 411.

## numbers

```java
void main() {
    IO.println(7 / 2);
    IO.println(7 / 2.0);
    IO.println((int) 3.9);
    IO.println(0.1 + 0.2);
    IO.println(Integer.MAX_VALUE + 1);
}
```

```output
3
3.5
3
0.30000000000000004
-2147483648
```

- Dividing one `int` by another gives an `int`, so the fraction is discarded. If either side is a `double`, the fraction is kept.
- Casting a `double` to an `int` also discards the fraction. It doesn't round.
- The largest `int` is a little over 2 billion. Adding 1 gives the smallest `int`, without an error. This is called **overflow**.

Use `long` for values that can grow past 2 billion, such as a time in milliseconds. If a wrong result would cause real damage, use `Math.addExact`, which throws an exception when the result doesn't fit. For money, Java has `BigDecimal`.

## missing

```java
record Contact(String name, String phone) {}

void main() {
    var ana = new Contact("Ana", null);

    if (ana.phone() == null) {
        IO.println("No phone number");
    } else {
        IO.println("Call " + ana.phone());
    }
}
```

```output
No phone number
```

A variable of a reference type can hold `null`, which means that it doesn't refer to any object. Calling a method on `null` throws a `NullPointerException`, without any warning from the compiler.

A primitive can't be `null`. If a number can be missing, such as an age in a database, use the **wrapper class** of its type, which is `Integer` for `int`. Collections need it as well: `List<Integer>` is allowed, and `List<int>` isn't.

Java converts between the two automatically, which is called **boxing** and **unboxing**. Unboxing `null` throws a `NullPointerException` too, so `int years = person.age();` fails when `age()` returns an `Integer` that is `null`.

## explaining

<details>
<summary>What a good answer covers</summary>

- Reassigning gives the variable another value. Mutating changes the object that the variable refers to.
- `final` prevents reassignment, because a second assignment doesn't compile. You can still add to an `ArrayList` in a `final` variable.
- To prevent mutation, use an object that can't change, such as a record or a list from `List.of`.
- Neither goes deeper than one level. A record can still hold an `ArrayList`, and that list can change.

</details>
