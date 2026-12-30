## kinds

Java has two. An **array** has a fixed length, which is set when the array is created. An **`ArrayList`** can grow and shrink, and in everyday code you'll use it far more often. You still need to know both, because an `ArrayList` keeps its items in an array, and because interview questions often hand you an `int[]`.

## reading

```java
void main() {
    List<Integer> degrees = new ArrayList<>(List.of(18, 21, 19));
    degrees.set(1, 22);
    degrees.add(17);

    IO.println(degrees);
    IO.println(degrees.getFirst() + " " + degrees.getLast() + " " + degrees.size());
}
```

```output
[18, 22, 19, 17]
18 17 4
```

`get(i)` reads the item at an index. If the index doesn't exist, it throws an `IndexOutOfBoundsException`, so a mistake shows up at once.

`add(1, x)` inserts an item at an index, and moves every item from there on up by one. `contains(x)` tells you whether the list has an item.

Declare the variable as `List`, which is the interface, and create an `ArrayList`. The rest of your code then doesn't depend on the kind of list, and you can change your mind in one place.

With a list of numbers, be careful with `remove`. It takes either an index or an item, and for an `int`, Java picks the index. To remove the value 7, write `degrees.remove(Integer.valueOf(7))`.

## selecting

```java
void main() {
    List<Integer> degrees = List.of(18, 21, 19, 25);

    List<Integer> warm = degrees.stream().filter(d -> d > 20).toList();
    IO.println(warm);

    List<Double> fahrenheit = degrees.stream().map(d -> d * 9 / 5.0 + 32).toList();
    IO.println(fahrenheit);
}
```

```output
[21, 25]
[64.4, 69.8, 66.2, 77.0]
```

A **stream** sends the items through one or more steps, and each step gets a function. `filter` keeps the items for which the function returns true, `map` calculates a new value from every item, and `toList` collects the results in a new list. The lesson on [streams](/lessons/java-streams) covers the other steps.

A loop that adds to a new `ArrayList` does the same, and it's just as good when a step gets complicated.

## part

```java
void main() {
    var week = List.of("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun");

    IO.println(week.subList(0, 5));
    IO.println(week.subList(5, week.size()));
}
```

```output
[Mon, Tue, Wed, Thu, Fri]
[Sat, Sun]
```

`subList` returns a view of the original list and not a copy, so a change to one shows up in the other. If you need a list of its own, write `new ArrayList<>(week.subList(0, 5))`. For an array, `Arrays.copyOfRange` returns a copy of a part.

## sharing

```java
void main() {
    List<String> monday = new ArrayList<>(List.of("Ana", "Bo"));
    List<String> tuesday = monday;
    tuesday.add("Cy");
    IO.println("Monday: " + monday);

    List<String> wednesday = new ArrayList<>(monday);
    wednesday.add("Di");
    IO.println("Monday: " + monday);
}
```

```output
Monday: [Ana, Bo, Cy]
Monday: [Ana, Bo, Cy]
```

`new ArrayList<>(monday)` creates a new list with the same items. Arrays behave the same way, and `clone()` copies one.

## changing

```java
void main() {
    var trees = new ArrayList<>(List.of("oak", "ash", "birch"));

    List<String> sorted = trees.stream().sorted().toList();
    IO.println(trees + " " + sorted);

    trees.sort(null);
    IO.println(trees);
}
```

```output
[oak, ash, birch] [ash, birch, oak]
[ash, birch, oak]
```

`add`, `set`, `remove` and `sort` change the list. A stream never changes the list that it reads from, and collects its results in a new one. `sort(null)` uses the natural ordering of the items, which is alphabetical here.

Some lists can't change at all. `List.of` and a stream's `toList` return an **unmodifiable** list, and calling `add` on it throws an `UnsupportedOperationException`. To get a list that you can change, pass it to `new ArrayList<>(...)`.

## comparing

```java
void main() {
    List<Integer> first = new ArrayList<>(List.of(1, 2));
    List<Integer> second = new ArrayList<>(List.of(1, 2));

    IO.println(first == second);
    IO.println(first.equals(second));
}
```

```output
false
true
```

`==` answers the first question, and `equals` the second. Arrays are different: `equals` on an array does the same as `==`, so compare the contents with `Arrays.equals(first, second)`.

## fixed

```java
void main() {
    int[] visitors = new int[7];
    visitors[0] = 5;

    IO.println(Arrays.toString(visitors));
    IO.println(visitors.length);

    try {
        visitors[7] = 1;
    } catch (ArrayIndexOutOfBoundsException e) {
        IO.println(e.getMessage());
    }
}
```

```output
[5, 0, 0, 0, 0, 0, 0]
7
Index 7 out of bounds for length 7
```

An array has as many places as you give it, and they start with a default value: 0 for numbers, `false` for `boolean`, and `null` for objects. An array of strings therefore starts out full of `null`. If you know the values, write them down, as in `int[] degrees = {18, 21, 19};`.

The `try` is only there so that the example can print the message. In real code, this exception means that a calculation is wrong, so correct the index instead of catching the exception.

If you print an array directly, you get something like `[I@5b480cf9`, which is its type and a hash code. `Arrays.toString` gives you the contents.

| Difference   | Array                      | `ArrayList`                |
| ------------ | -------------------------- | -------------------------- |
| Length       | Fixed                      | Grows and shrinks          |
| Holds        | Primitives or objects      | Objects only, so `Integer` |
| Read an item | `items[i]`                 | `items.get(i)`             |
| How many     | `items.length`             | `items.size()`             |
| Use it for   | Many numbers, a known size | Nearly everything else     |

The second row is why arrays are still used for large amounts of numbers. An `int[]` holds the numbers themselves, side by side. A `List<Integer>` holds references to `Integer` objects, which takes several times as much memory.

## costs

So don't take items from the front of a long `ArrayList` in a loop. An `ArrayDeque` is made for that. If you often ask whether something is in the list, use a `HashSet`, which finds it without checking every item. [Collections](/lessons/java-collections) compares them all, and [Arrays in Java](/dsa/dynamic-array#java) shows how an `ArrayList` grows.

## explaining

Answer out loud before you open the points: **what's the difference between an array and an `ArrayList`, and when would you use each?**

<details>
<summary>What a good answer covers</summary>

- An array has a fixed length. An `ArrayList` grows and shrinks, and keeps its items in an array of its own.
- An array can hold primitives such as `int`. An `ArrayList` holds only objects, so numbers become `Integer` objects, which take more memory.
- A list compares its contents with `equals`. For arrays, you need `Arrays.equals`.
- Use an `ArrayList` for nearly everything, and an array for many numbers or when the length is known.

</details>
