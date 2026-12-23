The state is one list, held in a closure. What decides whether this works is that the list is _replaced_, never changed. `announce` loops over the list as it was when it started, so whatever the listeners do in the meantime can't upset the loop.

Each listener gets its own `{ listener }` object. Two entries with the same function are still two different objects, so removing one leaves the other. It also makes stopping twice harmless: `filter` finds nothing to remove the second time.

The version with `indexOf` and `splice` is common and has two traps. Removing an item during the loop shifts the rest forward and one gets skipped. And if the item is already gone, `indexOf` gives -1, which `splice` reads as "the last one".

You'll meet this pattern everywhere: browser events, state libraries, and `useEffect` in React, which expects exactly this kind of function back.
