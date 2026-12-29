## calling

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

In Java, every function belongs to a class and is called a **method**. The type before the name is what the method returns, and `void` means that it returns nothing.

The method's name and its parameter types together are its **signature**. No two methods in a class can have the same one.

## optional

```java
int withTip(int bill) {
    return withTip(bill, 10);
}

int withTip(int bill, int percent) {
    return bill + bill * percent / 100;
}

void main() {
    IO.println(withTip(4000));
    IO.println(withTip(4000, 15));
}
```

```output
4400
4600
```

Java has no default values for parameters, so you write a second method with the same name. That's called **overloading**, and the compiler picks one of them by looking at the arguments. The shorter version calls the longer one and fills in the missing value, which keeps the actual work in a single place.

## many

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

Three dots after the type of the last parameter are called **varargs**. Inside the method, the arguments arrive as an array.

## changing

```java
void change(int count, List<String> names) {
    count = 99;
    names.add("Bo");
    names = new ArrayList<>(List.of("Cy"));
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

## passing

Java passes every argument **by value**. For a primitive, the method gets a copy of the number. For an object, it gets a copy of the reference, and both references lead to the same object.

"Objects are passed by reference" is therefore the wrong answer in an interview. If it were true, the caller's list would have been replaced.

## values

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

`text -> text + "!"` is a **lambda**, a short function without a name. The parameter that receives one has to have a **functional interface** as its type, which is an interface with exactly one abstract method. The lambda supplies that method, and `twice` calls it with `apply`.

`String::strip` is a **method reference**, a shorter way to write `text -> text.strip()`. [Streams](/lessons/java-streams) are built on this idea.

## outside

```java
int discount = 10;

int price(int cents) {
    return cents - cents * discount / 100;
}

void main() {
    IO.println(price(1000));
    discount = 50;
    IO.println(price(1000));
}
```

```output
900
500
```

## scope

A variable that's declared outside the methods is a **field**, and every method of the class can use it. The lesson on [classes and objects](/lessons/java-classes) shows how to protect a field from other code.

A lambda can also use the local variables around it, but only if nobody assigns them again. Such a variable is **effectively final**, and the compiler checks that. So a lambda can't be surprised by a new value, although it can still see changes inside an object.

## explaining

Answer out loud before you open the points: **does Java pass objects by reference?**

<details>
<summary>What a good answer covers</summary>

- No. Java passes everything by value.
- For a primitive, the method gets a copy of the number.
- For an object, it gets a copy of the reference, and both references lead to the same object.
- So a method can change the object, and the caller sees that.
- It can't make the caller's variable refer to another object. Assigning to the parameter changes only the copy.

</details>
