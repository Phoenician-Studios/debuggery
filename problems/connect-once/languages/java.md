The record of the finished run is a Java `record` too, and it's in the field of an anonymous class. A lambda couldn't replace that record later, because it can only use local variables that are **effectively final**, which means that nothing assigns to them a second time.

`synchronized` lets one thread in at a time. Without it, two threads that call `get` at the same moment could both see that there's no record yet, and open two connections.
