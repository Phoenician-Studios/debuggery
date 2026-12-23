Going too deep throws `StackOverflowError`. It's an `Error` and not an `Exception`, so `catch (Exception e)` misses it. The usual limit is somewhere above ten thousand calls.

```java
int depth(int n) {
    return n == 0 ? 0 : 1 + depth(n - 1);
}

void main() {
    IO.println(depth(1000));
    try {
        IO.println(depth(100_000_000));
    } catch (StackOverflowError e) {
        IO.println("StackOverflowError");
    }
}
```

```output
1000
StackOverflowError
```

An `int[]` takes four bytes for each number. A `List<Integer>` holds a reference to an object for each one, which is several times as much. Both are O(n), and for millions of numbers the difference decides whether they fit.

A stream handles items one at a time. `Files.lines(path)` reads a file that way, and `Files.readAllLines(path)` loads all of it.

```java
void main() {
    IO.println(LongStream.rangeClosed(1, 1_000_000).sum());
}
```

```output
500000500000
```
