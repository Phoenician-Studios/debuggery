## folders

```java
record Folder(String name, int sizeMb, List<Folder> folders) {}

int totalSize(Folder folder) {
    int total = folder.sizeMb();
    for (var inner : folder.folders()) {
        total += totalSize(inner);
    }
    return total;
}

void main() {
    var demos = new Folder("Demos", 5, List.of());
    var studio = new Folder("Studio", 30, List.of(demos));
    var live = new Folder("Live", 200, List.of());
    var music = new Folder("Music", 10, List.of(live, studio));

    IO.println(totalSize(music));
}
```

```output
245
```

## endless

```java
int countDown(int from) {
    return countDown(from - 1);
}

void main() {
    try {
        countDown(3);
    } catch (StackOverflowError error) {
        IO.println("StackOverflowError");
    }
}
```

```output
StackOverflowError
```

Java throws a `StackOverflowError`. It's an `Error` and not an `Exception`, so `catch (Exception e)` lets it through. Each thread has a call stack of its own, and the `-Xss` option sets how large it is.
