> A **stream** is a sequence of values that goes through a pipeline of operations, such as `filter` and `map`, and ends in one that produces a result. It doesn't store the values or change the collection they came from, and nothing runs until that last operation asks for a result.

Much of the code in an application takes a list, keeps some of the items, changes those and collects the results. With a loop, the reader has to work out what it does from the variables that it updates. A stream names each step, so you can read what happens from top to bottom.

A pipeline has three parts:

- A **source**, such as a list.
- Any number of **intermediate operations**, such as `filter`, `map` and `sorted`. Each of them returns a new stream.
- One **terminal operation**, such as `toList`, `sum` or `forEach`. It runs the pipeline and ends it.

A small library wants to know three things about its books: the titles of the long ones, the total number of pages, and how many books it has in each genre.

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

`groupingBy` takes up to three arguments: what to group by, which map to create, and what to do with each group. If you leave out the last two, you get a map with a list of books for each genre. Nothing is promised about that map's order, which is why the example asks for a `TreeMap`.

## Streams are lazy

An intermediate operation only describes work, and the terminal operation starts it. That's what **lazy** means. Values then go through the pipeline one at a time, so an operation such as `findFirst` can stop as soon as it has its answer, which is called **short-circuiting**.

This pipeline looks for the first tree with a name longer than four letters, and prints each name that it checks:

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

"willow" and "ash" were never checked, because the answer was already there. `sorted` is an exception: it needs every value before it can pass on the first one, so a `sorted` in the middle makes everything before it run in full.

Laziness also explains a common puzzle. If you forget the terminal operation, nothing runs at all, and there's no error. When a stream seems to do nothing, look for that first.

A stream can be used only once. A second terminal operation on it throws an `IllegalStateException`, so start again from the collection.

## Functions without side effects

The functions that you pass to a stream shouldn't change anything outside it, or depend on something that changes while it runs. People coming from loops often create a list and add to it in `forEach`. It's better to let the terminal operation build the result:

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

Both print the same here, and the difference shows with `parallelStream()`, which splits the work over several threads. Then the first version has a race condition, because several threads add to the same list at once: values can get lost, and the order can change. The second stays correct, and it's shorter as well.

The list from `toList()` can't be changed, so `add` and `remove` throw an `UnsupportedOperationException`. When you need one that can, use `collect(Collectors.toCollection(ArrayList::new))`.

## Optional

`findFirst` can't always find something, so it returns an `Optional`, which is an object that either holds one value or is empty. The point is that the caller can't overlook the empty case, as is easily done with `null`:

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

`orElse` says what to use when it's empty. Java evaluates that argument first, even when it isn't needed, so if the other value has to be loaded or created, use `orElseGet`. It takes a function, and calls it only when the `Optional` is empty.

If a missing value really is an error, use `orElseThrow`. Avoid `get()`, which does the same, but whose name doesn't warn anybody that it can throw. `Optional` is meant for return values. As a field or a parameter, it can be `null` itself, so there would be two ways to say "nothing".

## When a loop is better

Use a loop when a step has to change something outside the stream, when you need the index of each item, or when a checked exception is involved. A long pipeline that needs a comment to explain it is often clearer as a loop, too.

Speed is rarely a reason to choose one over the other. A stream over n items with `filter` and `map` is O(n), just as the loop is.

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
