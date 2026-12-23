Java has both halves. `int[]` and `String[]` are fixed blocks, and `ArrayList` is the dynamic array on top of one. It grows by about half its size each time. If you know how many items are coming, `new ArrayList<>(expected)` saves the copying.

```java
void main() {
    var names = new ArrayList<>(List.of("Ana", "Bo", "Cy"));
    names.add("Dee");
    names.add(0, "Abe");
    IO.println(names + " " + names.getLast());

    int[] counts = new int[3];
    counts[0] = 5;
    IO.println(Arrays.toString(counts));
}
```

```output
[Abe, Ana, Bo, Cy, Dee] Dee
[5, 0, 0]
```

An `ArrayList` can't hold an `int`. It holds `Integer` objects, which take more memory and are scattered around it. For millions of numbers, use `int[]`.

That leads to a trap. `remove` with an `int` removes by position, and with an `Integer` it removes by value.

```java
void main() {
    var scores = new ArrayList<>(List.of(30, 10, 20));
    scores.remove(1);
    IO.println(scores);
    scores.remove(Integer.valueOf(30));
    IO.println(scores);
}
```

```output
[30, 20]
[20]
```

`List.of` gives you a list that can't change. Calling `add` on it throws `UnsupportedOperationException`.
