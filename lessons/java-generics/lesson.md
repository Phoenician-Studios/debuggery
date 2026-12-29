> **Generics** are a language feature that lets a class or method work with many types while the compiler still checks each use. The type is left open as a **type parameter**, such as the `E` in `List<E>`, and whoever uses it fills it in.

Before generics, a list in Java held plain objects. You could put anything into it, and you had to cast whatever you took out. If somebody had added the wrong thing, you found out when the program ran, often far from the line that added it. With `List<String>`, that line doesn't compile.

You use generics every day through the collections. Writing your own is less common, and it's worth it when a method would otherwise be copied for several types. This one finds the largest item in a list of anything that can be compared:

```java
<T extends Comparable<T>> T largest(List<T> items) {
    T best = items.getFirst();
    for (T item : items) {
        if (item.compareTo(best) > 0) best = item;
    }
    return best;
}

void main() {
    IO.println(largest(List.of(3, 9, 4)) + 1);
    IO.println(largest(List.of("pear", "plum", "fig")).toUpperCase());
}
```

```output
10
PLUM
```

The type parameter `T`, by convention a single capital letter, connects what goes in with what comes out. For a list of numbers, the compiler knows that the result is a number, so `+ 1` works without a cast. For a list of strings, it lets you call `toUpperCase`.

`T extends Comparable<T>` is a **bounded type parameter**. It asks for the one ability that the method needs, which is that items can be compared. If you call `largest(List.of(new Object()))`, the code doesn't compile, because an `Object` can't be compared with another.

## A list of Integer isn't a list of Number

An `Integer` is a `Number`, but a `List<Integer>` isn't a `List<Number>`. Generic types are **invariant**, and for a good reason. If you could pass your list of integers as a list of numbers, the other code could add a `Double` to it, and your list would no longer hold only integers. Arrays are **covariant**, which means that an `Integer[]` is a `Number[]`. They do allow this, and fail with an `ArrayStoreException` when the program runs.

You'd still like to write one method that adds up a list of integers or a list of doubles. A **wildcard**, written `?`, makes that possible, because it tells the compiler whether you only read from the list or only add to it. `sum` reads numbers, and `addThree` adds one:

```java
double sum(List<? extends Number> numbers) {
    double total = 0;
    for (Number number : numbers) total += number.doubleValue();
    return total;
}

void addThree(List<? super Integer> numbers) {
    numbers.add(3);
}

void main() {
    List<Integer> integers = new ArrayList<>(List.of(1, 2));
    List<Number> mixed = new ArrayList<>(List.of(0.5));

    addThree(integers);
    addThree(mixed);
    IO.println(integers + " " + sum(integers));
    IO.println(mixed + " " + sum(mixed));
}
```

```output
[1, 2, 3] 6.0
[0.5, 3] 3.5
```

- `? extends Number` means a list of some kind of number. You can read numbers from it. You can't add any, because you don't know which kind it holds.
- `? super Integer` means a list that can hold integers. You can add them. What you read from it is only an `Object`, because it might hold other things too.

People remember this as **PECS**: producer extends, consumer super. A list that produces values for you gets `extends`, and a list that consumes your values gets `super`. If a method does both with the same list, don't use a wildcard.

## Gone when the program runs

The compiler checks generics, and then removes them and puts in casts where they're needed. This is called **type erasure**. It allowed Java 5 to add generics without breaking the code that already existed, and it means that a running program can't tell a list of strings from a list of integers.

The example shows both sides of that. The two lists have the same class, and a forced cast puts a string into a list of integers without any complaint:

```java
void main() {
    var words = new ArrayList<String>();
    var numbers = new ArrayList<Integer>();
    IO.println(words.getClass() == numbers.getClass());

    @SuppressWarnings({"unchecked", "rawtypes"})
    List<Integer> wrong = (List) new ArrayList<>(List.of("seven"));
    IO.println("nothing has complained yet");
    try {
        int seven = wrong.getFirst();
    } catch (ClassCastException e) {
        IO.println("now it has");
    }
}
```

```output
true
nothing has complained yet
now it has
```

Erasure explains several rules that otherwise look arbitrary:

- `new T()` and `new T[10]` don't compile, because at runtime nobody knows what `T` is.
- `item instanceof List<String>` doesn't compile when `item` is an `Object`, because the program could only check that it's a list.
- Two methods whose parameters differ only in a type argument, such as `save(List<String>)` and `save(List<Integer>)`, clash, because after erasure they're the same.
- A library that converts JSON to objects has to be told the type. You pass it a `Class<T>`, or with Jackson a `TypeReference` when you want a list.

It's also what an "unchecked" warning is about: the compiler can't promise the type anymore. When a variable of type `List<Integer>` refers to a list that holds something else, that's called **heap pollution**. As in the example, the `ClassCastException` comes later, in a line that did nothing wrong. Find out what caused a warning before you suppress it.

## Explain it

Answer out loud before you open the points: **what is type erasure, and what can't you do because of it?**

<details>
<summary>What a good answer covers</summary>

- The compiler uses type arguments to check the code, then removes them and inserts casts.
- At runtime a `List<String>` and a `List<Integer>` have the same class.
- So `new T()` and `new T[10]` don't compile, and neither does `item instanceof List<String>` when `item` is an `Object`. Two methods that differ only in a type argument clash.
- Code that needs the type at runtime has to be given it, for example as a `Class<T>`.

</details>
