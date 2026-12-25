If a method calls itself too often, Java throws a `StackOverflowError`. The limit depends on the size of the thread's stack and on how much each call has to keep, and it's usually above ten thousand calls. It's an `Error` and not an `Exception`, so `catch (Exception e)` doesn't catch it:

```java
int depth(int n) {
    return n == 0 ? 0 : 1 + depth(n - 1);
}

void main() {
    IO.println("1,000 calls deep: " + depth(1000));
    try {
        depth(100_000_000);
    } catch (StackOverflowError e) {
        IO.println("100 million calls deep: StackOverflowError");
    }
}
```

```output
1,000 calls deep: 1000
100 million calls deep: StackOverflowError
```

The type you choose matters too. An `int[]` takes four bytes for each number. A `List<Integer>` stores a reference to an object for each one, which takes several times as much. Both are O(n), but with millions of numbers, the difference decides whether they fit.

To go through many items without storing them all, use a stream, which handles one at a time:

```java
void main() {
    IO.println("Sum: " + LongStream.rangeClosed(1, 1_000_000).sum());
}
```

```output
Sum: 500000500000
```

`Files.lines(path)` reads a file in this way, while `Files.readAllLines(path)` loads all of it. Close the stream when you're done, with `try`-with-resources, or the file stays open.
