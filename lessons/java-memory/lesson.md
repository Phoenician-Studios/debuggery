> **Garbage collection** is how Java frees memory: it removes objects that the running program can no longer reach. A **memory leak** is an object the program is finished with that can still be reached, so it's never removed.

The collector starts from what's certainly in use, called the roots, which are mainly static fields and the local variables of running threads. It follows every reference from there, and whatever it can't reach is removed.

A leak shows as a service that needs a restart every few days, or as an `OutOfMemoryError` in a place that has nothing to do with it.

## A static map

```java
class Sessions {
    static final Map<String, byte[]> all = new HashMap<>();
}

void main() {
    for (int i = 0; i < 1000; i++) {
        Sessions.all.put("visitor " + i, new byte[100]);
    }
    IO.println(Sessions.all.size() + " kept, though they have all gone home");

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
1000 kept, though they have all gone home
50 kept with a limit
```

Any collection that lives as long as the application needs a limit or an end date. A field in a Spring bean counts, since the bean lives that long too. Use a cache library such as Caffeine when several threads share it.

## A key that changes

A `HashMap` files an entry under its key's hash code. Change the key afterwards, and the map looks in the wrong place.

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

The entry is in there, and neither name can get it out. Use records, strings and other values that never change as keys.

## What a thread carries along

A `ThreadLocal` is a variable that each thread has its own copy of. In a pool, the thread is used again for someone else, and the copy is still there.

```java
static final ThreadLocal<String> currentUser = new ThreadLocal<>();

void main() throws Exception {
    try (var pool = Executors.newFixedThreadPool(1)) {
        pool.submit(() -> currentUser.set("Ana")).get();
        IO.println("the next request sees: " + pool.submit(currentUser::get).get());

        pool.submit(() -> {
            currentUser.set("Ben");
            try {
                // Answer the request.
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

That's a leak, and it's also one person's data showing up in another person's request. Always `remove()` in a `finally`. `ScopedValue`, which arrived in Java 25, ends by itself when the block is done.

## Finding one

1. Look at how much is in use right after each garbage collection. If that line keeps climbing, something is leaking. A line that goes up and down is normal.
2. Start production with `-XX:+HeapDumpOnOutOfMemoryError`, so that a heap dump, a copy of everything in memory, is saved at that moment. You can also take a dump at any time with `jcmd <pid> GC.heap_dump file.hprof`. It contains your customers' data too, so treat it like the database.
3. Open it in Eclipse Memory Analyzer. The dominator tree lists what holds the most. The path to the GC roots says why it's still there.
