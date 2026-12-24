> An **array** in Java is an object that holds a fixed number of values of one type. Its length is set when it's created and never changes. When you need a list that grows, you use an **`ArrayList`**.

```java
void main() {
    int[] degrees = {18, 21, 19};
    degrees[1] = 22;

    IO.println(degrees[0]);
    IO.println(degrees.length);
    IO.println(Arrays.toString(degrees));
}
```

```output
18
3
[18, 22, 19]
```

Positions start at 0, so the last item is at `length - 1`. Printing an array directly gives something like `[I@5b480cf9`, which is why the example uses `Arrays.toString`.

## A new array is never empty

`new int[3]` makes room for three values, and each slot starts with a default: 0 for numbers, `false` for `boolean`, and `null` for objects. Going past the end throws an exception.

```java
void main() {
    int[] counts = new int[3];
    String[] names = new String[2];
    IO.println(Arrays.toString(counts) + " " + Arrays.toString(names));

    try {
        counts[3] = 1;
    } catch (ArrayIndexOutOfBoundsException e) {
        IO.println(e.getMessage());
    }
}
```

```output
[0, 0, 0] [null, null]
Index 3 out of bounds for length 3
```

## ArrayList

An `ArrayList` has an array inside. When it's full, it copies everything into a larger one, so you can keep adding.

```java
void main() {
    List<String> trees = new ArrayList<>();
    trees.add("oak");
    trees.add("ash");
    trees.add(1, "birch");

    IO.println(trees);
    IO.println(trees.get(0) + ", " + trees.size() + " in all");

    trees.remove("ash");
    IO.println(trees.contains("ash"));
}
```

```output
[oak, birch, ash]
oak, 3 in all
false
```

Declare the variable as `List`, the interface, and create an `ArrayList`. The rest of your code then doesn't depend on which kind of list it is.

## Which one to use

|              | Array                      | `ArrayList`                |
| ------------ | -------------------------- | -------------------------- |
| Length       | Fixed                      | Grows and shrinks          |
| Holds        | Primitives or objects      | Objects only, so `Integer` |
| Read an item | `items[i]`                 | `items.get(i)`             |
| How many     | `items.length`             | `items.size()`             |
| Use it for   | Many numbers, a known size | Nearly everything else     |

Two things catch people out. `List.of("oak", "ash")` makes a list that can't change, and `add` on it throws `UnsupportedOperationException`. And two arrays with the same values aren't equal by `equals`. Use `Arrays.equals`.

[Arrays in Java](#/dsa/dynamic-array/java) shows how an array grows, and what each operation costs.
