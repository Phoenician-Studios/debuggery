> A **stream** is a sequence of values that goes through a pipeline of operations, such as `filter` and `map`, and ends in one that produces a result. It doesn't store the values or change the collection they came from, and nothing runs until that last operation asks for a result.

The steps along the way are called intermediate operations. The last one, which collects the result, is the terminal operation.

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

## Nothing happens until the last step

Streams are lazy. Intermediate operations such as `filter` and `map` only describe the work. The terminal operation, such as `toList` or `findFirst`, pulls values through one at a time and stops when it has enough.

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

"willow" and "ash" were never checked. If you leave out the last step, nothing is checked at all, which is a common reason for a stream that seems to do nothing.

## Optional

`findFirst` returns an `Optional`, because there might be no match. It's a box that is either empty or holds one value.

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

Avoid `get()`, which throws when the box is empty. Use `orElse`, or `orElseThrow` when a missing value really is an error. `Optional` is meant for return values. For a field or a parameter, it adds a second way to say "nothing" next to null.

## When a loop is better

Use a loop when a step has to change something outside the stream, when you need the index, or when a checked exception is involved. A stream that needs a comment to explain it is also a good candidate. Interviewers care that you can explain the code and what it costs. They won't mark you down for a loop.
