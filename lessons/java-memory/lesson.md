> **Garbage collection** is the automatic process that frees memory in Java: it removes objects that the running program can no longer reach. A **memory leak** is an object the program is finished with that can still be reached, so it's never removed.

Because Java frees memory by itself, it's tempting to believe that it can't leak. It can, and a leak can take days to show. The service runs fine after each release, needs a restart every few days, and finally stops with an `OutOfMemoryError` in a place that has nothing to do with the cause.

To see how that happens, you need to know what the collector looks at.

## What the collector does

Java keeps data in two places. Each thread has a **stack**, with the parameters and local variables of the methods that it's in, and those disappear when a method returns. Objects live on the **heap**, which all threads share. A local variable holds a reference to an object, and the object itself is on the heap. Only the heap needs a collector.

The collector starts from what's certainly in use, called the **GC roots**. These are mainly static fields and the local variables of running threads. It follows every reference from there, and removes whatever it can't reach. Two objects that only refer to each other are removed as well. What it can't know is whether you'll ever use an object again, and that's where leaks come from.

Most objects are needed for a very short time, and the heap is organized around that. It's split into **generations**: new objects start in the young one, which is cleaned often and quickly, and those that survive a few collections move to the old one. This is how **G1**, the default collector, works. (Before Java 27, the JVM chose the simpler Serial collector on small machines, which included many containers.)

Parts of a collection pause every thread, which is called a **stop-the-world pause**. If a service responds slowly now and then for no visible reason, that's one thing to check. Calling `System.gc()` is only a request, so don't build on it.

## A collection that only grows

This leak is a common one. A website keeps some data for every visitor in a map, and nobody ever removes it. The second map in this example does the same job with a limit of 50:

```java
class Sessions {
    static final Map<String, byte[]> all = new HashMap<>();
}

void main() {
    for (int i = 0; i < 1000; i++) {
        Sessions.all.put("visitor " + i, new byte[100]);
    }
    IO.println(Sessions.all.size() + " kept, although nobody needs them");

    var recent = new LinkedHashMap<String, byte[]>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, byte[]> oldest) {
            return size() > 50;
        }
    };
    for (int i = 0; i < 1000; i++) {
        recent.put("visitor " + i, new byte[100]);
    }
    IO.println(recent.size() + " kept with a limit");
}
```

```output
1000 kept, although nobody needs them
50 kept with a limit
```

The first map is static, so everything in it can be reached for as long as the program runs. Any collection that lives as long as the application needs a limit, or a time after which entries are removed. A field in a Spring bean counts too, since a bean lives that long by default. When several threads share the collection, use a cache library such as Caffeine, which is thread-safe and offers both.

A listener that's registered and never removed is the same problem in disguise, because the object that it listens to keeps a list of its listeners.

## A key that changes

A `HashMap` files an entry under its key's hash code. If the key changes afterward, the map looks for it in the wrong place. In this example, a photo is stored under the tag "beach", and then somebody renames the tag to "sea":

```java
class Tag {
    String name;

    Tag(String name) {
        this.name = name;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof Tag tag && tag.name.equals(name);
    }

    @Override
    public int hashCode() {
        return name.hashCode();
    }
}

void main() {
    var photos = new HashMap<Tag, String>();
    var tag = new Tag("beach");
    photos.put(tag, "photo.jpg");

    tag.name = "sea";
    IO.println(photos.remove(tag));
    IO.println(photos.remove(new Tag("beach")));
    IO.println(photos.size());
}
```

```output
null
null
1
```

The entry is still in the map, and neither name finds it, so you can't remove it by key anymore. Use records, strings and other values that never change as keys.

## What a thread carries along

A `ThreadLocal` is a variable of which each thread has its own copy. Frameworks use it for information about the current request, such as who is signed in. In a thread pool, however, the same thread handles the next request too, and the copy is still there.

This pool has one thread. The first request stores a name and doesn't clean up, and the later one does:

```java
static final ThreadLocal<String> currentUser = new ThreadLocal<>();

void main() throws Exception {
    try (var pool = Executors.newFixedThreadPool(1)) {
        pool.submit(() -> currentUser.set("Ana")).get();
        IO.println("the next request sees: " + pool.submit(currentUser::get).get());

        pool.submit(() -> {
            currentUser.set("Ben");
            try {
                // Respond to the request.
            } finally {
                currentUser.remove();
            }
        }).get();
        IO.println("and now: " + pool.submit(currentUser::get).get());
    }
}
```

```output
the next request sees: Ana
and now: null
```

The value stays for as long as the thread does, which is a leak. What's worse is that one person's data shows up in another person's request. Always call `remove()` in a `finally` block. `ScopedValue`, which arrived in Java 25, ends by itself when its block is done, so there's nothing to forget.

## Finding a leak

1. **Check that there is one.** Look at how much of the heap is in use right after each full garbage collection. If that number keeps climbing, something is probably leaking. Memory that goes up and drops again at each collection is normal.
2. **Get a heap dump**, which is a copy of everything in memory. Start production with `-XX:+HeapDumpOnOutOfMemoryError`, so that one is saved when the memory runs out, or take one at any time with `jcmd <pid> GC.heap_dump file.hprof`. It contains your customers' data too, so protect it as you would the database.
3. **Find out what's holding on to the memory.** Open the dump in Eclipse Memory Analyzer. The dominator tree lists the objects that keep the most memory alive, and the path to the GC roots shows why each of them is still there.

## Explain it

Answer out loud before you open the points: **Java has a garbage collector, so how can it have memory leaks?**

<details>
<summary>What a good answer covers</summary>

- The collector removes what can't be reached from the GC roots. It can't tell whether you'll use an object again.
- A leak is an object that's reachable and no longer needed.
- Common causes are static collections and caches without a limit, listeners that are never removed, and `ThreadLocal` values in a thread pool.
- You find it by taking a heap dump and following the path from the largest objects to the GC roots.

</details>
