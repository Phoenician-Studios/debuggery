In Java, use an `ArrayDeque` through the `Deque` interface. There is a class called `Stack`, and its own documentation points you to `Deque` instead. `Stack` extends `Vector`, so it locks on every call and lets anyone reach into the middle with `get(i)`.

```java
void main() {
    Deque<String> undo = new ArrayDeque<>();
    undo.push("write title");
    undo.push("add photo");

    IO.println(undo);
    IO.println(undo.peek());
    IO.println(undo.pop() + ", " + undo.pop());
    IO.println(undo.peek());
}
```

```output
[add photo, write title]
add photo
add photo, write title
null
```

On an empty deque `pop` throws `NoSuchElementException`, while `peek` and `poll` return `null`. An `ArrayDeque` refuses to store `null`, so that answer can only mean "empty".

The order it prints in is worth remembering. A `Deque` goes from the top down, and the old `Stack` class goes from the bottom up.

Very deep recursion ends in a `StackOverflowError`. Each thread has its own stack with a fixed size, and a `Deque` of your own is limited only by the heap.
