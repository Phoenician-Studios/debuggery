> A **thread pool** is a group of threads that take tasks from a shared queue. It lets a program reuse threads, and limits how many run at once, instead of starting a new one for every task.

You submit a task. A free thread takes it, and if there isn't one, the task waits in the queue.

What people forget is the queue. `Executors.newFixedThreadPool(2)` has one without an end. If tasks come in faster than they're done, it grows until the memory is full, and every task waits longer than the one before. So say how much may wait.

This pool has 2 threads and room for 3 more tasks. The tasks don't finish until the latch lets them go, so you can see it fill up.

```java
void main() throws InterruptedException {
    var release = new CountDownLatch(1);
    var pool = new ThreadPoolExecutor(
        2, 2, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(3));

    for (int task = 1; task <= 7; task++) {
        try {
            pool.submit(() -> {
                release.await();
                return null;
            });
            IO.println("task " + task + ": " + pool.getPoolSize() + " running, "
                + pool.getQueue().size() + " waiting");
        } catch (RejectedExecutionException e) {
            IO.println("task " + task + ": no, try again later");
        }
    }
    release.countDown();
    pool.shutdown();
}
```

```output
task 1: 1 running, 0 waiting
task 2: 2 running, 0 waiting
task 3: 2 running, 1 waiting
task 4: 2 running, 2 waiting
task 5: 2 running, 3 waiting
task 6: no, try again later
task 7: no, try again later
```

Being refused right away is better than waiting a minute for an answer nobody is there to read. A web server would turn it into a 503, the status for "too busy, come back later". With `CallerRunsPolicy`, the thread that handed in the task does the work itself, which slows down whoever is sending too much.

## How big?

- **Work that computes**: about as many threads as there are processors. More only take turns.
- **Work that waits**, for a database or another service: use virtual threads. They're cheap, so you don't need a pool of them.

What you still need is a limit on the thing you're calling. A thousand virtual threads can all wait at once, and the small service behind them can't take a thousand requests. A `Semaphore` hands out a fixed number of permits. Whoever wants one when they're all out has to wait.

```java
void main() {
    var permits = new Semaphore(3);
    var inside = new AtomicInteger();
    var most = new AtomicInteger();

    try (var threads = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 200; i++) {
            threads.submit(() -> {
                permits.acquire();
                try {
                    most.accumulateAndGet(inside.incrementAndGet(), Math::max);
                    Thread.sleep(1);
                    return inside.decrementAndGet();
                } finally {
                    permits.release();
                }
            });
        }
    }
    IO.println(most.get() <= 3 ? "never more than 3 inside" : "too many");
}
```

```output
never more than 3 inside
```

## A pool that waits for itself

A task that hands another task to its own pool, and then waits for it, needs two threads. When all of them are busy waiting, nobody is left to do the work.

```java
void main() throws Exception {
    var pool = Executors.newFixedThreadPool(1);
    var outer = pool.submit(() -> {
        var inner = pool.submit(() -> "done");
        try {
            return inner.get(200, TimeUnit.MILLISECONDS);
        } catch (TimeoutException e) {
            return "gave up, " + inner.state();
        }
    });
    IO.println(outer.get());
    pool.shutdown();
}
```

```output
gave up, RUNNING
```

Without the time limit it would hang forever. With ten threads it works in every test, and stops on the day ten of these arrive together. Give the two kinds of work a pool each.

## Don't lose the error

`submit` gives you a `Future`, which will hold the result. If the task fails, it holds the exception instead. If you never call `get()`, nobody finds out. Call it, or catch and log inside the task. Then name your threads, so a log line or a thread dump tells you whose they are.
