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

`T extends Comparable<T>` asks for the one thing the method needs: that items can be compared. Nothing was cast, and `largest(List.of(new Object()))` doesn't compile.

## A list of Integer isn't a list of Number

An `Integer` is a `Number`, so this rule surprises people. If Java allowed it, you could put a `Double` into someone's list of integers. A wildcard, written `?`, says which direction you need.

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

People remember it as "producer extends, consumer super". If you do both with the same list, don't use a wildcard.

## Gone when the program runs

The compiler checks generics and then removes them. This is called erasure. At runtime both of these are just an `ArrayList`.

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

That's why you can't write `new T()` or `item instanceof List<String>`, and why a library that turns JSON into objects wants a `TypeReference` when you ask for a list.

It's also what an "unchecked" warning is about. The compiler can't promise the type any more, and the error will come later, in a line that did nothing wrong. Read those warnings before you silence them.
