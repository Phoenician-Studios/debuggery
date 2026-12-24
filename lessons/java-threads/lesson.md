> A **thread** is an independent path of execution inside a program, and all threads share the same objects. A **race condition** is when the result depends on which thread gets there first, because they use the same data without coordinating and at least one of them changes it.

A web server handles each request on its own thread, so two of them can run the same method on the same object at the same moment. Any field they both change is at risk.

`count++` looks like one step and is three: read, add, write. Two threads can both read 5 and both write 6. This example forces that order, so you can see it happen every time.

```java
int count = 5;

void main() throws InterruptedException {
    var bothHaveRead = new CyclicBarrier(2);
    Runnable addOne = () -> {
        int seen = count;
        try {
            bothHaveRead.await();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
        count = seen + 1;
    };

    var first = Thread.ofPlatform().start(addOne);
    var second = Thread.ofPlatform().start(addOne);
    first.join();
    second.join();
    IO.println(count);
}
```

```output
6
```

Two additions, and the count went up by one. In real code you don't get a barrier. You get a total that is a little off, sometimes, on a busy day.

## Let one class do the whole step

The classes in `java.util.concurrent` do read, change and write as one step that nothing can get in between.

```java
void main() {
    var total = new AtomicInteger();
    var perPage = new ConcurrentHashMap<String, Integer>();

    try (var pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 1000; i++) {
            String page = i % 4 == 0 ? "/about" : "/home";
            pool.submit(() -> {
                total.incrementAndGet();
                perPage.merge(page, 1, Integer::sum);
            });
        }
    }

    IO.println(total);
    IO.println(new TreeMap<>(perPage));
}
```

```output
1000
{/about=250, /home=750}
```

Leaving the `try` block waits for every task to finish.

A safe class doesn't make several calls safe together. `if (!map.containsKey(key)) map.put(key, value)` still has a gap in the middle, even on a `ConcurrentHashMap`. Use the one method that does both, such as `putIfAbsent` or `merge`.

## Waiting for several answers

A virtual thread costs very little, so you can start one per task and simply wait in it. They've been a normal part of Java since version 21. They suit work that waits, such as calls to other services.

```java
CountDownLatch started = new CountDownLatch(2);

String fetch(String what) throws InterruptedException {
    started.countDown();
    started.await(); // Goes on once both have started.
    return what;
}

void main() throws Exception {
    try (var threads = Executors.newVirtualThreadPerTaskExecutor()) {
        var weather = threads.submit(() -> fetch("sunny"));
        var traffic = threads.submit(() -> fetch("quiet roads"));
        IO.println(weather.get() + ", " + traffic.get());
    }
}
```

```output
sunny, quiet roads
```

The latch stands in for a slow service and proves the point: each task waits for the other to start. Run one after the other, the first would wait forever.

`get()` waits for the answer. If the task threw, `get()` throws an `ExecutionException` with the original inside as its cause.

## The cheapest fix

Don't share. Local variables belong to one thread, and an object that never changes can be read by all of them. Before you reach for a lock, check whether the field needs to be there at all.
