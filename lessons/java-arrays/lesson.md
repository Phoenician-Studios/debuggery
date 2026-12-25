> An **array** in Java is an object that holds a fixed number of values of one type. Its length is set when you create it and never changes. For a list that can grow and shrink, you use an **`ArrayList`**.

In everyday Java code, you'll use an `ArrayList` far more often than an array. You still need to know both, because an `ArrayList` is built on an array and shares its costs, and because interview questions often hand you an `int[]`.

This program keeps the temperatures of three days in an array, corrects the second one, and reads some values back:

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

Positions start at 0, so the last item is at `length - 1`. If you print an array directly, you get something like `[I@5b480cf9`, which is the type and a hash code instead of the contents. `Arrays.toString` gives you the contents.

## A new array starts with default values

`new int[3]` makes room for three values, and fills it with a default: 0 for numbers, `false` for `boolean`, and `null` for objects. An array of strings therefore starts out full of `null`, and calling a method on one of its items before you've filled it fails.

Java also checks every position that you use, and throws an exception if it's outside the array:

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

The `try` is only there so that the example can print the message. In real code, this exception means that a calculation is wrong, so correct the position instead of catching the exception.

## Two variables, one array

An array is an object, so a variable holds a reference to it. When you assign one array variable to another, only the reference is copied, and both variables refer to the same array. A change that you make through one of them is visible through the other.

A café plans its staff for the week this way, and Tuesday's plan starts from Monday's:

```java
void main() {
    String[] monday = {"Ana", "Bo"};
    String[] tuesday = monday;
    tuesday[1] = "Cy";
    IO.println(Arrays.toString(monday));

    String[] wednesday = monday.clone();
    wednesday[0] = "Di";
    IO.println(Arrays.toString(monday));
}
```

```output
[Ana, Cy]
[Ana, Cy]
```

Changing Tuesday changed Monday too, because there was only ever one array. For Wednesday the café used `clone()`, which makes a real copy, so Monday stayed as it was.

Lists behave the same way, and `new ArrayList<>(names)` copies one. Both copies are **shallow**: they copy the references to the items, so if the items are objects that can change, the original and the copy still share them.

## ArrayList

An `ArrayList` keeps its items in an array of its own. When that array is full, it creates a larger one and copies everything over, so you can keep adding without thinking about the length.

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

`add("ash")` puts an item at the end, which is fast. `add(1, "birch")` puts one in the middle, and every item after it has to move up a place, so it takes longer the longer the list is.

Declare the variable as `List`, which is the interface, and create an `ArrayList`. The rest of your code then doesn't depend on the kind of list, and you can change your mind in one place.

With a list of numbers, there's a trap in `remove`. It exists in two versions: one takes a position, and the other takes the item to remove. If you pass an `int`, Java picks the one that takes a position:

```java
void main() {
    List<Integer> numbers = new ArrayList<>(List.of(5, 1, 7));
    numbers.remove(1);
    IO.println(numbers);

    numbers.remove(Integer.valueOf(7));
    IO.println(numbers);
}
```

```output
[5, 7]
[5]
```

The first call removed the 1, because the 1 was at position 1. `numbers.remove(7)` would have thrown an `IndexOutOfBoundsException`, since there's no position 7. To remove a value, pass it as an object with `Integer.valueOf`.

## Comparing

`equals` on an array only checks whether it's the same array, just like `==`. To compare the contents, use `Arrays.equals`. A list compares its items by itself, which is one more reason to prefer lists:

```java
void main() {
    int[] first = {1, 2};
    int[] second = {1, 2};
    IO.println(first.equals(second));
    IO.println(Arrays.equals(first, second));

    IO.println(List.of(1, 2).equals(List.of(1, 2)));
}
```

```output
false
true
true
```

## Which one to use

| Difference   | Array                      | `ArrayList`                |
| ------------ | -------------------------- | -------------------------- |
| Length       | Fixed                      | Grows and shrinks          |
| Holds        | Primitives or objects      | Objects only, so `Integer` |
| Read an item | `items[i]`                 | `items.get(i)`             |
| How many     | `items.length`             | `items.size()`             |
| Use it for   | Many numbers, a known size | Nearly everything else     |

The second row is why arrays are still used for large amounts of numbers. An `int[]` holds the numbers themselves, side by side. A `List<Integer>` holds references to `Integer` objects, which takes several times as much memory.

`List.of("oak", "ash")` creates a list that can't change, and calling `add` on it throws an `UnsupportedOperationException`. To get one that you can change, pass it to `new ArrayList<>(...)`.

[Arrays in Java](/#/dsa/dynamic-array/java) shows how an array grows, and what each operation costs.
