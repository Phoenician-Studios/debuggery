> A **thread** is an independent path of execution inside a program, and all threads share the same objects. A **race condition** is a bug in which the result depends on the order in which the threads' steps happen to run, because they use the same data without coordinating and at least one of them changes it.

Even if you never start a thread yourself, your code probably runs on several. A web server handles many requests at the same time, and may run the same method on the same object for two of them at once. Code that's correct for one visitor can then lose an order when two arrive together.

These bugs are hard to find, because they depend on timing. A test can pass a thousand times, and the code can still fail under real load. Since you can't rely on testing here, you need to recognize the code that's at risk.

Every thread has a **stack** of its own, where its local variables live. Objects live on the **heap**, which all threads share. So a local variable is safe, because only its own thread can see it. A field isn't, once two threads can reach the object that it belongs to.

Java has two kinds of thread:

- A **platform thread** is a thread of the operating system. Each one needs a good deal of memory, so programs usually keep to a few thousand.
- A **virtual thread** is scheduled by Java itself and costs very little, so a program can have millions. They suit work that waits, such as calls to other services. They don't make calculations faster, because the computer doesn't have more processors.

Two things can go wrong with shared data. A step can be interrupted halfway, which is about atomicity, and a change can stay unseen by other threads, which is about visibility.

## Atomicity

An operation is **atomic** when no other thread can see it half done or get in between. `count++` looks like a single step, and it's three: read the value, add one, write it back. Two threads can both read 5 and both write 6.

In a real program, that happens now and then. This example uses a barrier, which holds both threads until each of them has read the value, so you can see it happen every time:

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

Two additions, and the count went up by only one.

`AtomicInteger` and `ConcurrentHashMap`, from the `java.util.concurrent` packages, have methods that do the reading, changing and writing as one atomic step. Here, 1,000 tasks on 8 threads count the visits to a website, in total and for each page, and none of them gets lost:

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

Leaving the `try` block waits for every task to finish, so the numbers are complete when they're printed.

Two atomic calls in a row aren't atomic together. `if (!map.containsKey(key)) map.put(key, value)` has a gap in the middle, in which another thread can add the same key, even if the map is a `ConcurrentHashMap`. This pattern is called **check-then-act**. Use the one method that does both, such as `putIfAbsent` or `merge`.

## Visibility

When one thread changes a field, another thread isn't guaranteed to see the new value. To run faster, the compiler and the processor may keep a value in a register, or change the order of steps that look independent. Inside one thread, you can't tell. Between two threads, you can.

**Happens-before** is the rule that says when you may rely on seeing a change. If one action happens before another, the second sees everything that the first one did. These are the cases to remember:

- Releasing a lock happens before the next time a thread takes that same lock.
- A write to a `volatile` field happens before every later read of it.
- `thread.start()` happens before anything that the thread does.
- Everything that a thread does happens before another thread returns from `join()` on it.

The usual example is a flag that tells a worker to stop. The worker reads it in a loop, and the main thread sets it:

```java
volatile boolean stopped = false;

void main() throws InterruptedException {
    var worker = Thread.ofPlatform().start(() -> {
        while (!stopped) Thread.onSpinWait();
        IO.println("The worker saw the change");
    });
    stopped = true;
    worker.join();
    IO.println("Done");
}
```

```output
The worker saw the change
Done
```

Without `volatile`, Java is allowed to read `stopped` once and loop forever, because nothing inside the loop changes it.

`volatile` gives you visibility and no atomicity, so `count++` on a `volatile` field is still a race condition: another thread can get in between the read and the write. It fits a flag that one thread sets and others read. When you need both, use an atomic class or a [lock](/lessons/java-locks).

## Getting a result back

In application code, you rarely create threads by hand. You give tasks to an **executor**, which runs them on its threads. `submit` returns a `Future`, an object that will hold the result once it's there.

This program asks two services for the weather and the traffic at the same time. The latch stands in for their slowness: each task waits until the other has started, so the program can only finish if both really run at once.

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

`get()` waits for the result. If the task threw an exception, `get()` throws an `ExecutionException` with the original as its cause, so the failure reaches the thread that asked for the result.

## Share less

A **thread-safe** class works correctly however many threads use it. There are three ways to get there, and the first two are easier to get right, because they leave you nothing to protect:

- Keep the data in local variables, so that only one thread has it. This is called thread confinement.
- Make the object immutable, so that there's nothing to change.
- Protect every access with a lock or an atomic class.

## Explain it

Answer out loud before you open the points: **what does `volatile` do, and why doesn't it make `count++` safe?**

<details>
<summary>What a good answer covers</summary>

- A write to a `volatile` field happens before every later read, so other threads see the new value.
- Without it, a thread may keep using an old value.
- `count++` is a read, an addition and a write. Another thread can get in between, and one of the updates is lost.
- For that you need an atomic step: `AtomicInteger`, or a lock around it.
- `volatile` fits a flag that one thread sets and others read.

</details>
