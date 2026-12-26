## creating

```java
void main() {
    final String city = "Lisbon";
    int seats = 40;
    seats = seats + 10;

    IO.println("The theater in " + city + " has " + seats + " seats");
}
```

```output
The theater in Lisbon has 50 seats
```

A declaration starts with the type, and the variable keeps that type for as long as it exists. With `var`, the compiler works out the type from the value on the right, which saves you from writing a long type twice. The variable exists only between the braces around it.

Java has two kinds of type. A **primitive type**, such as `int`, `double` or `boolean`, holds the value itself. A **reference type**, such as `String`, an array or any class, holds a reference to an object.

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

`final` means that the variable can't be given another value. It works on local variables, parameters and fields. When the contents shouldn't change either, use the list that `List.of` returns. It throws an `UnsupportedOperationException` if you add to it.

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

Java is **statically typed**. The compiler checks every line, and code whose types don't fit doesn't compile, so this mistake never reaches a user. Converting the text is still your job, and `Integer.parseInt` throws a `NumberFormatException` if the text isn't a whole number.

Watch out for `IO.println(age + 1)`. It compiles and prints 411, because `+` joins text as soon as one side is a `String`.

## numbers

```java
void main() {
    IO.println(7 / 2);
    IO.println(7 / 2.0);
    IO.println(0.1 + 0.2);
    IO.println(Integer.MAX_VALUE + 1);
}
```

```output
3
3.5
0.30000000000000004
-2147483648
```

Dividing one `int` by another gives an `int`, so the fraction is dropped. An `int` goes up to about 2 billion, and past that it continues from the lowest value, which is called **overflow**. Use `long` for numbers that can grow like that, such as milliseconds. Where a wrong result would do real damage, use `Math.addExact`, which throws an exception instead. For money, there's `BigDecimal`.

## missing

```java
record Contact(String name, String phone) {}

void main() {
    var contact = new Contact("Ana", null);

    IO.println(contact.phone());
    if (contact.phone() == null) {
        IO.println("No phone number");
    }
}
```

```output
null
No phone number
```

A variable of a reference type can hold `null`, which means that it refers to no object. Calling a method on it throws a `NullPointerException`.

A primitive such as `int` can't be `null`. Where a number can be missing, use its **wrapper class**, `Integer`, and check it before you copy it to an `int`. Copying a `null` throws a `NullPointerException` too.

## explaining

<details>
<summary>What a good answer covers</summary>

- Declare it `final`. Code that assigns to it a second time doesn't compile.
- `final` protects the variable and not the object it refers to. You can still add to an `ArrayList` or call a setter.
- To protect the contents too, use a type that can't change, such as a record or the list from `List.of`. A record's own fields can still refer to something that changes, such as an `ArrayList`.

</details>
