> **Generics** let a class or method work with many types while the compiler still checks each use. The type is left open as a type parameter, such as the `E` in `List<E>`, and whoever uses it fills it in.

`List<String>` fills it in with `String`, so adding a number to it doesn't compile. You can do the same in your own code. A type parameter, usually one capital letter, connects what goes in with what comes out.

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

`T extends Comparable<T>` is a **bounded type parameter**. It asks for the one thing the method needs: that items can be compared. Nothing was cast, and `largest(List.of(new Object()))` doesn't compile.

## A list of Integer isn't a list of Number

An `Integer` is a `Number`, but a `List<Integer>` isn't a `List<Number>`. Generic types are **invariant**. If Java allowed it, you could put a `Double` into someone's list of integers. (Arrays do allow it, and fail with an `ArrayStoreException` when the program runs.) A **wildcard**, written `?`, says which direction you need.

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

- `? extends Number` is a list you read numbers from. You can't add to it, because you don't know which kind it holds.
- `? super Integer` is a list you put integers in. What you read from it is only an `Object`.

This is known as **PECS**: producer extends, consumer super. If you do both with the same list, don't use a wildcard.

## Gone when the program runs

The compiler checks generics and then removes them, putting in casts where they're needed. This is called **type erasure**. It let Java 5 add generics without breaking older code. At runtime both of these are just an `ArrayList`.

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

That's why you can't write `new T()`, or `item instanceof List<String>` when `item` is an `Object`, and why a library that turns JSON into objects wants a `TypeReference` when you ask for a list.

It's also what an "unchecked" warning is about. The compiler can't promise the type any more. A list that holds something other than its type says is called **heap pollution**, and the `ClassCastException` comes later, in a line that did nothing wrong. Find out what a warning is about before you suppress it.

## Explain it

Answer out loud before you open the points: **what is type erasure, and what can't you do because of it?**

<details>
<summary>What a good answer covers</summary>

- The compiler uses type arguments to check the code, then removes them and inserts casts.
- At runtime a `List<String>` and a `List<Integer>` have the same class.
- So `new T()` and `new T[10]` don't compile, and neither does `item instanceof List<String>` when `item` is an `Object`. Two methods that differ only in a type argument clash.
- Code that needs the type at runtime has to be given it, for example as a `Class<T>`.

</details>
