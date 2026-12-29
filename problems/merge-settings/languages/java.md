The solution takes the settings as maps, which is what a library such as Jackson can create from JSON. The pattern is `Map<?, ?>`, because of **type erasure**, the process in which the compiler checks generic types and then removes them from the compiled code. When the program runs, a map no longer knows the types of its keys and values. So Java can check that a value is a map, but not that it's a `Map<String, Object>`.

`new HashMap<>(defaults)` creates a shallow copy, so the solution has its own `deepCopy`.

`__proto__` is a key like any other here, because maps in Java have no prototype.
