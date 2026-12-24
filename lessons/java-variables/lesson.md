> A **variable** is a name for a value. In Java, every variable has a **type** that's fixed when you declare it, and the compiler refuses a value that doesn't fit it.

```java
void main() {
    int seats = 40;
    double price = 12.5;
    boolean isOpen = true;
    String city = "Lisbon";

    if (isOpen) {
        IO.println(city + " can take in " + seats * price);
    }
}
```

```output
Lisbon can take in 500.0
```

Java has two kinds of type.

- A **primitive type** holds the value itself. There are eight. The ones you'll use most are `int` and `long` for whole numbers, `double` for fractions, `boolean` for true or false, and `char` for one character. Their names start with a small letter.
- A **reference type** holds a reference to an object. `String`, arrays and every class are reference types. A variable of a reference type can also hold `null`, which means that there's no object.

## var and final

With `var`, the compiler works out the type from the value. The type is still fixed. `final` means that the variable can't be given another value.

```java
void main() {
    var count = 3; // an int, from now on
    count = count + 1;
    // count = "four"; doesn't compile

    final var limit = 10;
    // limit = 11; doesn't compile
    IO.println(count + " of " + limit);
}
```

```output
4 of 10
```

## Numbers

Three things surprise people. Dividing one `int` by another drops the fraction. An `int` that gets too big starts again from the bottom, which is called overflow. And a cast to `int` cuts the fraction off, without rounding.

```java
void main() {
    IO.println(7 / 2);
    IO.println(7 / 2.0);

    int largest = Integer.MAX_VALUE;
    IO.println(largest + " + 1 = " + (largest + 1));

    IO.println((int) 3.9);
}
```

```output
3
3.5
2147483647 + 1 = -2147483648
3
```

Overflow gives no error. Use `long` when a number can pass two billion, or `Math.addExact`, which throws. Don't keep money in a `double`, because it can't store most fractions exactly. Use `BigDecimal`, or count in cents.

## null

Calling a method on `null` throws a `NullPointerException`. Primitives can't be `null`, but each has a wrapper class that can, such as `Integer` for `int`. Java converts between the two by itself, which is called boxing. Unboxing a `null` throws too.

```java
void main() {
    Integer age = null;
    try {
        int years = age;
        IO.println(years);
    } catch (NullPointerException e) {
        IO.println("There's no number in there");
    }
}
```

```output
There's no number in there
```

Use the primitive unless you need `null`, or need to put the value in a collection. `List<int>` isn't allowed, and `List<Integer>` is.
