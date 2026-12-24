> A **stream** is a sequence of values that goes through a pipeline of operations, such as `filter` and `map`, and ends in one that produces a result. It doesn't store the values or change the collection they came from, and nothing runs until that last operation asks for a result.

A pipeline has three parts:

- A **source**, such as a list.
- Any number of **intermediate operations**, such as `filter`, `map` and `sorted`. Each returns a new stream.
- One **terminal operation**, such as `toList`, `sum` or `forEach`. It runs the pipeline and ends it.

```java
record Book(String title, String genre, int pages) {}

void main() {
    var books = List.of(
        new Book("Salt Roads", "travel", 310),
        new Book("Night Ferry", "crime", 280),
        new Book("Low Tide", "crime", 190),
        new Book("Over the Pass", "travel", 420));

    List<String> longTitles = books.stream()
        .filter(book -> book.pages() > 250)
        .map(Book::title)
        .sorted()
        .toList();
    IO.println(longTitles);

    int pages = books.stream().mapToInt(Book::pages).sum();
    IO.println(pages);

    Map<String, Long> perGenre = books.stream()
        .collect(Collectors.groupingBy(Book::genre, TreeMap::new, Collectors.counting()));
    IO.println(perGenre);
}
```

```output
[Night Ferry, Over the Pass, Salt Roads]
1200
{crime=2, travel=2}
```

`groupingBy` takes up to three things: what to group by, which map to build, and what to do with each group. Leave the last two out and you get a `HashMap` of lists.

## Streams are lazy

**Lazy** means that intermediate operations only describe the work. The terminal operation starts it. Values then go through the pipeline one at a time, and an operation such as `findFirst` stops as soon as it has its answer. That's called short-circuiting.

```java
void main() {
    var firstLong = Stream.of("oak", "cedar", "willow", "ash")
        .filter(tree -> {
            IO.println("checking " + tree);
            return tree.length() > 4;
        })
        .map(String::toUpperCase)
        .findFirst();
    IO.println(firstLong);
}
```

```output
checking oak
checking cedar
Optional[CEDAR]
```

"willow" and "ash" were never checked. Without a terminal operation nothing is checked at all, which is a common reason for a stream that seems to do nothing. `sorted` is an exception to one at a time, because it needs every value before it can pass on the first.

A stream can be used once. A second terminal operation on it throws an `IllegalStateException`, so start again from the collection.

## Functions without side effects

The functions you pass shouldn't change anything outside the stream, or depend on something that changes while it runs. Let the terminal operation build the result, instead of adding to a list of your own in `forEach`.

```java
void main() {
    var trees = List.of("oak", "cedar", "ash");

    var lengths = new ArrayList<Integer>();
    trees.stream().forEach(tree -> lengths.add(tree.length())); // Don't
    IO.println(lengths);

    IO.println(trees.stream().map(String::length).toList()); // Do
}
```

```output
[3, 5, 3]
[3, 5, 3]
```

Both print the same here. With `parallelStream()`, which splits the work over several threads, the first is a race condition: values can get lost, and the order can change. The second stays correct.

The list from `toList()` can't be changed: `add` and `remove` throw an `UnsupportedOperationException`. When you need one that can, use `collect(Collectors.toCollection(ArrayList::new))`.

## Optional

`findFirst` returns an `Optional`, because there might be no match. An `Optional` is an object that either holds one value or is empty.

```java
Optional<String> nickname(String name) {
    return name.equals("Elizabeth") ? Optional.of("Liz") : Optional.empty();
}

void main() {
    IO.println(nickname("Elizabeth").map(String::toUpperCase).orElse("no nickname"));
    IO.println(nickname("Omar").map(String::toUpperCase).orElse("no nickname"));
}
```

```output
LIZ
no nickname
```

Avoid `get()`, which throws when it's empty. Use `orElse`, or `orElseThrow` when a missing value really is an error. Java works out the argument of `orElse` first, even when it isn't needed. If the other value has to be loaded or created, use `orElseGet`, which takes a function and calls it only when the `Optional` is empty. `Optional` is meant for return values. For a field or a parameter, it adds a second way to say "nothing" next to null.

## When a loop is better

Use a loop when a step has to change something outside the stream, when you need the index, or when a checked exception is involved. A long pipeline that needs a comment is often clearer as a loop. Both take the same number of steps: a stream over n items with `filter` and `map` is O(n), as the loop is.

## Explain it

Answer out loud before you open the points: **what's the difference between an intermediate and a terminal operation?**

<details>
<summary>What a good answer covers</summary>

- An intermediate operation, such as `filter` or `map`, returns another stream and only describes work.
- A terminal operation, such as `toList` or `findFirst`, runs the pipeline and ends it. Without one, nothing happens.
- That's what lazy means. Values go through one at a time, so `findFirst` can stop early.
- `sorted` is an exception, because it needs every value first.
- A stream can be used only once. A second terminal operation throws an `IllegalStateException`.

</details>
