A Java method can't contain another one, so what the search has to remember is in the fields of a small class, `Planner`.

`stages.get(name)` returns `null` for a task that the search hasn't reached yet, so the enum only needs the other two stages.

Each task in a chain adds one more call to the call stack. A chain of 1,000 is no problem, but much longer ones end in a `StackOverflowError`. An explicit stack, such as an `ArrayDeque`, doesn't have that limit.
