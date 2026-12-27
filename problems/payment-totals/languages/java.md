`PaymentEvent` is a **sealed interface**, which means that only certain types can implement it. Without a `permits` clause, these are the ones in the same file. So the compiler knows every type of event.

The `switch` is the exhaustiveness check. It uses **pattern matching**, and such a `switch` only compiles if it covers every type. A `default` would turn that check off, because it covers any type that somebody adds later. Step 4 still works without one: if this class wasn't compiled again after a type was added, the `switch` throws a `MatchException`.
