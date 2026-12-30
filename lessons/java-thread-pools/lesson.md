> A **thread pool** is a group of threads that take tasks from a shared queue. It lets a program reuse threads, and limits how many run at once, instead of starting a new one for every task.

Starting a thread of the operating system takes time and memory. A server that starts one for every request works well until many requests arrive together, and then it spends its memory on threads and does little else. With a pool, you submit a task, and a free thread takes it. If all of them are busy, the task waits in the queue.

That queue is the part people forget. `Executors.newFixedThreadPool(2)` creates a pool whose queue is **unbounded**, which means that it has no limit. If tasks come in faster than they're finished, the queue grows until the memory is full, and every task waits longer than the one before it. So decide how many tasks may wait, and what happens to the next one.

This pool has 2 threads and room for 3 more tasks. A latch keeps the tasks from finishing, so you can watch the pool fill up:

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

The first two tasks got a thread, the next three waited, and the last two were refused with a `RejectedExecutionException`. Refusing sounds harsh, but the caller learns at once that the system is busy. The alternative is a response that arrives a minute later, when nobody is there to read it. A web server would respond with 503 Service Unavailable, the status for "too busy, come back later".

Refusing isn't the only policy. With `CallerRunsPolicy`, the thread that submitted the task does the work itself. While it's busy, it can't submit more, which slows down whoever is sending too much. Slowing the sender down like this is called **backpressure**.

## How big should a pool be?

It depends on what the tasks spend their time on:

- **Work that computes**, which is called CPU-bound, needs about as many threads as there are processors. With more, the threads only take turns, and switching between them costs time.
- **Work that waits** for a database or another service, which is called I/O-bound, leaves the processor free, so more threads help. Use virtual threads for it. They're so cheap that you don't need a pool, and you can start a new one for each task.

What you still need is a limit that protects the service you're calling. A thousand virtual threads can all wait at once without trouble, but a small service behind them can't handle a thousand requests. A **semaphore** hands out a fixed number of permits, and whoever wants one when they're all out has to wait. Here, 200 tasks share 3 permits, and the program records the highest number that were inside at the same time:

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

A task that submits another task to its own pool, and then waits for the result, needs two threads. If every thread is busy waiting like that, none is left to do the work that they're waiting for. This is called a **thread starvation deadlock**. With a pool of a single thread, it happens right away:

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

`RUNNING` only means that the inner task hasn't finished. It never started, because the pool's one thread was waiting for it. Without the time limit, the program would hang forever. With ten threads, it works in every test, and hangs on the day that ten such tasks arrive together. The solution is to give the two kinds of task a pool each.

## Don't lose the error

When you submit a task, you get a `Future`, which will hold the result. If the task fails, it holds the exception instead, and if you never call `get()`, nobody finds out. The work silently didn't happen. Call `get()`, or catch and log the exception inside the task.

Give your threads a name as well, by passing the pool a `ThreadFactory`. A log line or a thread dump then tells you which pool a thread belongs to, and that's often the first thing you want to know when something hangs.

## Explain it

Answer out loud before you open the points: **how do you choose the size of a thread pool, and what happens when all of its threads are busy?**

<details>
<summary>What a good answer covers</summary>

- For work that computes, use about as many threads as there are processors. For work that waits, more threads help. Virtual threads are so cheap that you don't need a pool.
- When all threads are busy, new tasks wait in the queue. The queue of `newFixedThreadPool` has no limit, so it can grow until the memory is full.
- Give the queue a limit, and decide what happens to the next task. The pool can refuse it, or `CallerRunsPolicy` lets the caller do the work, which is a form of backpressure.
- The limit also protects the service that you call. With virtual threads, use a semaphore for that.
- A task that waits for another task in the same pool can block it forever. Give the two kinds of task a pool each.

</details>
