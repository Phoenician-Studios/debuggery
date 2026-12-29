> A **lock** is a synchronization mechanism that controls which threads can use shared data. Usually only one thread can hold it at a time, and others that want it have to wait. That's called **mutual exclusion**.

Classes such as `AtomicInteger` make a single operation safe. Many rules cover more than one field, however: money leaves one account and arrives in another, or a seat is marked as taken and a ticket is created. No other thread may see the state in between, and for that you need a lock.

Locks have a cost. Threads that wait do nothing, and if two of them wait for each other, they wait forever. So the goal is to hold as few locks as you can, for as short a time as you can.

Every object in Java has a lock of its own, called its **monitor**. A `synchronized` method takes the monitor of the object that it's called on, and releases it when it ends. This wallet exchanges 10 coins for a note, and 500 tasks try to do that at the same time:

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

The wallet had 100 coins, so exactly 10 tasks succeeded. Without the lock, two of them could both see the last 10 coins, and both take them.

`describe` is synchronized as well, and that part is often forgotten. A lock only works when everyone who touches the fields uses it, readers included, and when they all use the same one. Without it, a reader could see that the coins are gone while the note isn't there yet. It could even go on seeing old values, because without a lock nothing guarantees [visibility](/lessons/java-threads).

For a single flag, such as `private volatile boolean stopped`, you don't need a lock. With `volatile`, every read sees the latest write. It doesn't make `count++` safe, though.

## Deadlocks

When a thread needs two locks, the order in which it takes them matters. Picture a house where the kitchen and the garage have one key each. Ana takes the key to the kitchen, and then wants the one to the garage. Ben takes the key to the garage, and then wants the one to the kitchen. If both hold on to what they have, neither can ever go on. This is called a **deadlock**.

A deadlock is hard to notice, because nothing fails. There's no exception and no line in the log. Requests simply never get a response.

In real code, it only happens when the timing is just wrong. The next example forces it, and uses two classes to do that. A `CountDownLatch` makes a thread wait at `await()` until others have called `countDown()` often enough, so both threads have their first lock before either tries the second. A `ReentrantLock` is a lock that you take and release yourself, and its `tryLock()` returns `false` when somebody else has it, instead of waiting. Reentrant means that a thread that already holds the lock can take it again, which is true of `synchronized` as well:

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

With `synchronized` or `lock()`, both threads would have waited forever.

The usual cure is **lock ordering**, an order that every thread follows. This program moves money between two accounts in both directions, and always locks the account with the lower id first. Then the threads can't end up waiting for each other in a circle:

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

Each of the 1,000 iterations moved 3 cents one way and 2 back, and nothing was lost.

## Working with locks

- **Hold a lock for as short a time as you can.** Never call a slow service, or code that you didn't write, while you hold one. Everybody else waits for it too, and unknown code might take a lock of its own.
- **Always `unlock()` in a `finally` block.** If an exception skips it, the lock is never released. `synchronized` does this for you, so prefer it unless you need what only a `Lock` offers, such as `tryLock`.
- **A lock works in one process.** If your application runs on three servers, there are three locks, and they don't know about each other. A rule about shared data belongs in the database.
- **When something hangs, run `jstack <pid>`.** It prints a **thread dump**, which shows what each thread is doing and which lock it's waiting for, and it names a deadlock when it finds one.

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
