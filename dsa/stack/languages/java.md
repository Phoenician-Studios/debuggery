In Java, use an `ArrayDeque` through the `Deque` interface. There's also a class called `Stack`, but its own documentation recommends `Deque` instead. `Stack` extends `Vector`, so it takes a lock on every call, and `get(i)` lets anybody read the middle.

```java
void main() {
    Deque<String> undo = new ArrayDeque<>();
    undo.push("write title");
    undo.push("add photo");

    IO.println(undo);
    IO.println("Popped: " + undo.pop());
    IO.println("Popped: " + undo.pop());
    IO.println("Top: " + undo.peek());
}
```

```output
[add photo, write title]
Popped: add photo
Popped: write title
Top: null
```

On an empty deque, `pop` throws a `NoSuchElementException`, while `peek` and `poll` return `null`. An `ArrayDeque` doesn't accept `null` as an item, so a `null` from them can only mean that the deque is empty.

The first line shows the order: a `Deque` prints from the top down. The old `Stack` class prints from the bottom up.

Recursion that goes too deep ends in a `StackOverflowError`. Each thread has a call stack of a fixed size, and a `Deque` of your own is limited only by the heap.
