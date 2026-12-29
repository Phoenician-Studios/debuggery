The record of the finished run is a Java `record` too, and it's in the field of an anonymous class. A lambda couldn't replace that record later, because the only local variables it can use are final or effectively final ones. A variable is **effectively final** if its value never changes after it was assigned.

`synchronized` lets one thread in at a time. Without it, two threads that call `get` at the same moment could both see that there's no record yet, and open two connections.
