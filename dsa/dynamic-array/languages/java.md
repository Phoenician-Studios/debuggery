Java has both kinds. `int[]` and `String[]` are blocks with a fixed size, and `ArrayList` is a dynamic array that uses one inside. It grows by about half its size each time. If you know how many items are coming, `new ArrayList<>(expected)` saves the copying.

```java
void main() {
    var names = new ArrayList<>(List.of("Ana", "Bo", "Cy"));
    names.add("Dee");
    names.add(0, "Abe");
    IO.println(names);
    IO.println("Last: " + names.getLast());

    int[] counts = new int[3];
    counts[0] = 5;
    IO.println(Arrays.toString(counts));
}
```

```output
[Abe, Ana, Bo, Cy, Dee]
Last: Dee
[5, 0, 0]
```

An `ArrayList` can't hold an `int`. It holds `Integer` objects, which need more memory and can be anywhere in it. For millions of numbers, use `int[]`.

The difference between the two also decides what `remove` does. With an `int` it removes the item at that position, and with an `Integer` it removes the item that has that value:

```java
void main() {
    var scores = new ArrayList<>(List.of(30, 10, 20));
    scores.remove(1);
    IO.println("Without position 1: " + scores);
    scores.remove(Integer.valueOf(30));
    IO.println("Without the value 30: " + scores);
}
```

```output
Without position 1: [30, 20]
Without the value 30: [20]
```

`List.of` returns a list that can't be changed, and calling `add` on it throws an `UnsupportedOperationException`. That's why both examples copy it into an `ArrayList` first.
