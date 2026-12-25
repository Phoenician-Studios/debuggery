> A **variable** is a named place in memory that holds a value. In Java, every variable has a **type**, which is fixed when you declare it, and the compiler refuses any value that doesn't fit it.

Fixed types cost you a few more words, and they pay for themselves as a program grows. If a method expects a number and somebody passes text, the program doesn't compile, so the mistake never reaches a customer. The types also tell the next reader what each value is.

This program works out how much a cinema earns when it's full. It declares four variables, each with a type, a name and a first value:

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

## Primitive and reference types

Java has two kinds of type, and the difference explains a lot of what comes later: why `==` misleads people, how arguments are passed to methods, and where `null` comes from.

- A **primitive type** holds the value itself. There are eight of them, and their names start with a small letter. You'll mostly use `int` and `long` for whole numbers, `double` for fractions, `boolean` for true or false, and `char` for a single character.
- A **reference type** holds a reference, which tells Java where to find an object. `String`, arrays and every class are reference types. A variable of a reference type can also hold `null`, which means that it refers to no object at all.

## var and final

With `var`, the compiler works out the type from the value on the right, which saves you from writing a long type twice. The type is still fixed. `final` means that the variable can't be given another value. A reader who sees it doesn't have to look for a line that changes it.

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

Use `var` when the type is obvious from the line, as in `var names = new ArrayList<String>()`. When it isn't, as in `var result = load()`, writing the type out helps whoever reads it next.

## Numbers

Arithmetic in Java has three rules that catch people out, and none of them gives you an error:

- If you divide one `int` by another, the result is an `int` too, so the fraction is dropped.
- If an `int` goes past its largest value, it continues from the lowest one. This is called **overflow**.
- If you cast a `double` to `int`, the fraction is cut off. It isn't rounded.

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

An `int` goes up to about two billion, which sounds like a lot until you count milliseconds or add up a company's sales in cents. Use `long` for numbers that can grow like that. Where a wrong result would do real damage, use `Math.addExact`, which throws an exception when the result doesn't fit.

Never keep money in a `double`. It stores numbers in binary, and most decimal fractions, 0.1 among them, have no exact binary form, so small errors add up. Use `BigDecimal`, or count in whole cents.

## null and wrapper classes

A primitive always has a value, so it can't say "unknown". A person's age in a database can be missing, however, and for that each primitive type has a **wrapper class** whose variables can be `null`, such as `Integer` for `int`. Java converts between the two by itself. Going from `int` to `Integer` is called **boxing**, and going back is called **unboxing**.

That conversion is easy to overlook. When you call a method on `null`, you get a `NullPointerException`, and unboxing a `null` calls a method behind the scenes. In this example, the exception comes from a line that only seems to copy a number:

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

Prefer the primitive, because it can't be `null`. Use the wrapper class when a value can really be missing, or when you put numbers in a collection: `List<Integer>` is allowed, and `List<int>` isn't.
