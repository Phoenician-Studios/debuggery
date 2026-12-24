> A **lock** controls which threads can use shared data. Usually only one thread can hold it at a time, and others that want it have to wait. That's called **mutual exclusion**.

The classes in `java.util.concurrent` make a single operation safe. When a rule covers several fields, you need a lock.

Every object in Java can be used as a lock. A `synchronized` method takes the lock of the object it's called on, and gives it back at the end.

```java
class Wallet {
    private int coins = 100;
    private int notes = 0;

    synchronized boolean swap() {
        if (coins < 10) return false;
        coins -= 10;
        notes += 1;
        return true;
    }

    synchronized String describe() {
        return coins + " coins, " + notes + " notes";
    }
}

void main() {
    var wallet = new Wallet();
    try (var pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 500; i++) pool.submit(wallet::swap);
    }
    IO.println(wallet.describe());
}
```

```output
0 coins, 10 notes
```

500 tasks tried, and exactly 10 succeeded. Without the lock, two of them could both see the last 10 coins, and both take them.

`describe` is synchronized as well, and that part is often forgotten. A lock only works when everyone who touches the fields uses it, readers included. Without it, a reader could see the coins already gone and the note not there yet. It might even go on seeing old values, because without a lock nothing guarantees [visibility](/#/lessons/java-threads).

For a single flag, such as `private volatile boolean stopped`, `volatile` is enough: every read sees the latest write. It doesn't make `count++` safe.

## Two locks, two orders

Ana takes the kitchen and then wants the garage. Ben takes the garage and then wants the kitchen. If both get their first lock, neither can get the second. This is called a deadlock.

In real code it takes bad luck and a busy day. Here, two latches make sure of it. A `CountDownLatch` makes a thread wait at `await()` until others have called `countDown()` often enough. A `ReentrantLock` is a lock you take and give back yourself, and its `tryLock()` answers `false` when somebody else has it.

```java
void main() throws Exception {
    var kitchen = new ReentrantLock();
    var garage = new ReentrantLock();
    var bothInside = new CountDownLatch(2);
    var bothTried = new CountDownLatch(2);

    try (var threads = Executors.newVirtualThreadPerTaskExecutor()) {
        var ana = threads.submit(() -> takeBoth(kitchen, garage, bothInside, bothTried));
        var ben = threads.submit(() -> takeBoth(garage, kitchen, bothInside, bothTried));
        IO.println("Ana got both: " + ana.get());
        IO.println("Ben got both: " + ben.get());
    }
}

boolean takeBoth(Lock first, Lock second, CountDownLatch bothInside, CountDownLatch bothTried)
        throws InterruptedException {
    first.lock();
    try {
        bothInside.countDown();
        bothInside.await();
        // With lock() in place of tryLock(), the program would stop here for good.
        boolean gotSecond = second.tryLock();
        bothTried.countDown();
        bothTried.await();
        if (gotSecond) second.unlock();
        return gotSecond;
    } finally {
        first.unlock();
    }
}
```

```output
Ana got both: false
Ben got both: false
```

With `synchronized` or `lock()`, neither would ever go on. There's no error and no log line. Requests just stop being answered.

The cure is an order that everyone follows. If each thread takes the lock with the lowest id first, no circle can form.

```java
record Account(int id, AtomicInteger cents) {}

void move(Account from, Account to, int amount) {
    var first = from.id() < to.id() ? from : to;
    var second = first == from ? to : from;
    synchronized (first) {
        synchronized (second) {
            from.cents().addAndGet(-amount);
            to.cents().addAndGet(amount);
        }
    }
}

void main() {
    var rent = new Account(1, new AtomicInteger(5000));
    var food = new Account(2, new AtomicInteger(5000));
    try (var pool = Executors.newFixedThreadPool(8)) {
        for (int i = 0; i < 1000; i++) {
            pool.submit(() -> move(rent, food, 3));
            pool.submit(() -> move(food, rent, 2));
        }
    }
    IO.println(rent.cents() + " " + food.cents());
}
```

```output
4000 6000
```

## Working with locks

- **Hold one for as short a time as you can.** Never call a slow service, or code you didn't write, while you hold it.
- **Always `unlock()` in a `finally`.** `synchronized` does that for you, so prefer it unless you need `tryLock`.
- **A lock works in one process.** If your application runs on three servers, there are three locks. A rule about shared data belongs in the database.
- **When something hangs**, run `jstack <pid>`. It prints what each thread is waiting for, and names deadlocks when it finds them.

## Explain it

Answer out loud before you open the points: **the method that changes the data is `synchronized`, and the one that reads it isn't. What can go wrong?**

<details>
<summary>What a good answer covers</summary>

- A lock only works when everyone who touches the data uses it, readers included.
- The reader can see a change that's half done: one field new, the other still old.
- It may also go on seeing old values, because without a lock nothing guarantees visibility.
- Make both methods `synchronized` on the same object.
- For a single flag, `volatile` is enough.

</details>
