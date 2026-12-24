> A **method** is a named block of code that belongs to a class. It takes values called **parameters**, and it returns a value of the type it declares, or nothing if that type is `void`.

```java
double withTip(double bill, int percent) {
    return bill + bill * percent / 100;
}

void main() {
    IO.println(withTip(40, 15));
}
```

```output
46.0
```

The name and the parameter types together are the method's signature. The names in the declaration are parameters, and the values you pass, here 40 and 15, are arguments.

## Overloading

Two methods in a class can have the same name if their parameters differ. That's called overloading. The compiler picks one by looking at the arguments. Java has no default values for parameters, so people often write a shorter version that calls the longer one.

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

Three dots after a type take any number of arguments, and the method gets them as an array. This is called varargs.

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

A method gets a copy of each argument. For a primitive, that's a copy of the number. For an object, it's a copy of the reference, and both references lead to the same object. So a method can change the object you gave it, but it can't make your variable point to another one.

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

"Bo" was added to the list that both sides share. "Cy" went into a new list that only the method knew about. Interviewers like this question, and "objects are passed by reference" is the wrong answer.

## Passing a method to a method

Java has no functions outside a class, but you can pass a piece of code as a **lambda**. The parameter's type is a functional interface, which is an interface with one abstract method.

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

`String::strip` is a method reference, a shorter way to write `text -> text.strip()`. [Streams](/#/lessons/java-streams) are built on this.

## static

An ordinary method, called an instance method, works on one object and can use its fields. A `static` method belongs to the class and has no object.

```java
class Ticket {
    static final double VAT = 0.2;
    final double price;

    Ticket(double price) {
        this.price = price;
    }

    double total() {
        return addVat(price);
    }

    static double addVat(double amount) {
        return amount * (1 + VAT);
    }
}

void main() {
    IO.println(new Ticket(50).total());
    IO.println(Ticket.addVat(10));
}
```

```output
60.0
12.0
```

Make a method static when it needs nothing from the object. Be careful with static fields that change: the whole program shares them, and so do all its threads.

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
