A `CopyOnWriteArrayList` does the replacing by itself. Whenever something is added or removed, it creates a new array, and a loop that's already running continues with the old one. Changing an `ArrayList` during the loop usually causes a `ConcurrentModificationException`.

It's also thread-safe, so several threads can use it at the same time without a lock. Every change copies the whole array, so it's meant for lists that are read much more often than they change, such as a list of listeners.
