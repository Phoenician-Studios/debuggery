The returned function has to guarantee that `setup` never runs again after it has succeeded, and that every call returns the result of that run.

The solution uses **lazy initialization**, which means that a value is only created when it's first used. The value is kept in a **closure**, which is a function together with the variables of the scope it was created in. The function can still use them after the code around it has finished. In this solution, one of these variables holds a record of the finished run.

Each time the returned function is called, it does the following:

1. If there's no record yet, run `setup` and store its result in a new record.
2. Return the result from the record.

| Call   | Record | What happens                                        |
| ------ | ------ | --------------------------------------------------- |
| first  | none   | `setup` runs, and its result is stored and returned |
| second | exists | the stored result is returned                       |

The record makes it possible to tell "`setup` hasn't run yet" from "`setup` returned nothing". If the result were stored without a record, a `setup` that returns nothing would run again on every call.

If `setup` throws an error, no record is created, so the next call tries again. Every call to `once` starts with its own empty record, so functions that are wrapped separately never share a result.

### A follow-up question

Answer out loud before you open the points: **what would you change if `setup` were asynchronous?**

<details>
<summary>What a good answer covers</summary>

- **What to remember:** The operation itself, such as a promise or a future, as soon as it has started. Callers that arrive while the connection is still opening then wait for the same operation. If you only store the finished result, each of them opens a connection of its own.
- **When it fails:** Remove the stored operation, so that the next call tries again. Everyone who was already waiting gets the error.
- **What it doesn't solve:** A connection that opened well can break an hour later. `once` would keep returning it. A connection pool checks its connections and replaces them.

</details>
