In Java, use an `ArrayDeque` through the `Queue` interface. Inside, it's the wrapping block from the first build.

```java
void main() {
    Queue<String> jobs = new ArrayDeque<>();
    jobs.offer("print");
    jobs.offer("scan");

    IO.println(jobs.peek());
    IO.println(jobs.poll() + ", " + jobs.poll() + ", " + jobs.poll());
}
```

```output
print
print, scan, null
```

`Queue` has two methods for everything. `offer`, `poll` and `peek` answer with `false` or `null` when they can't do it. `add`, `remove` and `element` throw. Pick one set and stay with it.

`LinkedList` is a `Queue` too, and it's usually slower than `ArrayDeque`. The one thing it adds is that it can hold `null`, and then `poll` returning `null` no longer tells you the queue is empty.

Between threads, use a `BlockingQueue`. `ArrayBlockingQueue` has a fixed size, so `put` waits when it's full and `take` waits when it's empty.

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
    IO.println(orders.take());
    IO.println(orders.take());
}
```

```output
soup
salad
```
