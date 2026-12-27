An `int` can't be `null`. With `OptionalInt`, the return type says that there may be no position, and the caller has to handle that.

An `ArrayDeque` is the usual choice for a stack. Java also has an older class called `Stack`, whose own documentation recommends a `Deque`.
