In Java, use an `ArrayDeque` through the `Queue` interface. Inside, it's a circular buffer like the first build.

```java
void main() {
    Queue<String> jobs = new ArrayDeque<>();
    jobs.offer("print");
    jobs.offer("scan");

    IO.println("Next: " + jobs.peek());
    IO.println("Took: " + jobs.poll());
    IO.println("Took: " + jobs.poll());
    IO.println("Took: " + jobs.poll());
}
```

```output
Next: print
Took: print
Took: scan
Took: null
```

`Queue` has two methods for everything. `offer`, `poll` and `peek` return `false` or `null` when they can't do it, and `add`, `remove` and `element` throw an exception. Choose one set for your code, so that every empty queue is handled the same way.

`LinkedList` is a `Queue` too, but it's usually slower than `ArrayDeque`. It also accepts `null` as an item, and then a `null` from `poll` no longer tells you that the queue is empty.

To pass work between threads, use a `BlockingQueue`. An `ArrayBlockingQueue` has a fixed capacity: `put` waits when it's full, and `take` waits when it's empty. This one has room for a single order, so the kitchen's thread waits with the salad until the soup has been taken:

```java
void main() throws InterruptedException {
    var orders = new ArrayBlockingQueue<String>(1);
    Thread.startVirtualThread(() -> {
        try {
            orders.put("soup");
            orders.put("salad");
        } catch (InterruptedException stopped) {
            Thread.currentThread().interrupt();
        }
    });
    IO.println("Took: " + orders.take());
    IO.println("Took: " + orders.take());
}
```

```output
Took: soup
Took: salad
```
