The state is one list, held in a closure. What decides whether this works is that the list is _replaced_, never changed. `announce` loops over the list as it was when it started, so whatever the listeners do in the meantime can't upset the loop.

Each listener gets its own `{ listener }` object. Two entries with the same function are still two different objects, so removing one leaves the other. It also makes stopping twice harmless: `filter` finds nothing to remove the second time.

The version with `indexOf` and `splice` is common and has two traps. Removing an item during the loop shifts the rest forward and one gets skipped. And if the item is already gone, `indexOf` gives -1, which `splice` reads as "the last one".

You'll meet this pattern everywhere: browser events, state libraries, and `useEffect` in React, which expects exactly this kind of function back.

### A follow-up question

Answer out loud before you open the points: **what happens to the other listeners when one of them throws an error?**

<details>
<summary>What a good answer covers</summary>

- **What happens:** The loop stops. Listeners further down never hear the announcement, and the error lands in the code that called `announce`, which has nothing to do with it.
- **The fix:** Put a `try`/`catch` around each call, report the error, and go on with the next listener. The browser does the same for its own events: it reports the error, and the other listeners still run.
- **Asynchronous listeners:** The `try`/`catch` doesn't see their errors, because `announce` doesn't wait for the promise. A failure becomes an unhandled rejection. Handle it with `.catch`, or make `announce` wait for all of them.
- **Listeners that nobody removes:** The list keeps them, and everything they refer to, in memory. That's a common **memory leak**, and the reason `listen` returns a function that removes the listener.

</details>
