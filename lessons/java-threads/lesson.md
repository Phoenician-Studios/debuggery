> A **thread** is an independent path of execution inside a program, and all threads share the same objects. A **race condition** is when the result depends on which thread gets there first, because they use the same data without coordinating and at least one of them changes it.

Every thread has a stack of its own, where its local variables live. Objects live on the heap, which all threads share. So a local variable is safe, and a field may not be: a web server can run the same method on the same object for two requests at once.

Java has two kinds of thread. A **platform thread** is a thread of the operating system. Each needs a good deal of memory, so programs usually keep to a few thousand. A **virtual thread** is scheduled by Java itself and costs very little, so it can have millions. Virtual threads suit work that waits, such as calls to other services. They don't make calculations faster.

Two things go wrong with shared data: a step that isn't atomic, and a change that isn't visible.

## Atomicity

An operation is **atomic** when no other thread can see it half done or get in between. `count++` isn't. It's three steps: read, add, write. Two threads can both read 5 and both write 6. This example forces that order, so you can see it happen every time.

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

Two additions, and the count went up by one. Without the barrier it would happen now and then, which makes a race condition hard to find with a test.

The classes in `java.util.concurrent` do read, change and write as one atomic step.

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

Two atomic calls in a row aren't atomic together. `if (!map.containsKey(key)) map.put(key, value)` has a gap in the middle, even on a `ConcurrentHashMap`. This is called check-then-act. Use the one method that does both, such as `putIfAbsent` or `merge`.

## Visibility

When one thread changes a field, another isn't guaranteed to see the new value. The compiler and the processor may keep a value in a register, or change the order of steps that look independent. Inside one thread you can't tell. Between two, you can.

**Happens-before** is the rule that says when you may rely on it. If one action happens before another, the second sees everything the first one did. These are the cases to remember:

- Giving back a lock happens before the next time a thread takes that same lock.
- A write to a `volatile` field happens before every later read of it.
- `thread.start()` happens before anything that thread does.
- Everything a thread does happens before another returns from `join()` on it.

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

Without `volatile`, Java is allowed to read `stopped` once and loop forever. `volatile` gives you visibility and not atomicity, so `count++` on a `volatile` field is still a race condition. A lock gives you both. See [Locks](/#/lessons/java-locks).

## Getting a result back

An executor runs tasks on threads, and `submit` returns a `Future`, which stands for the result.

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

The latch stands in for a slow service. Each task waits for the other to start, so this only finishes because both run at the same time.

`get()` waits for the result. If the task threw, `get()` throws an `ExecutionException` with the original as its cause.

## Share less

The simplest fix is to have nothing to protect. A **thread-safe** class is one that works correctly however many threads use it, and there are three ways to get there. Keep the data in local variables, so only one thread has it. Make the object immutable, so there's nothing to change. Or protect every access with a lock or an atomic class.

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
