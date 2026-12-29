This problem is a version of **Event Emitter**, a common interview question.

The announcer has to guarantee that an announcement reaches everybody who was listening when it started, even if listeners are added or removed while it's going out.

The solution uses the **observer pattern**, a design pattern that lets objects subscribe to another object that notifies all of them when something happens. In this solution, the listeners subscribe to the announcer. Their list is treated as **immutable**, which means that it's never changed after it was created. Adding or removing a listener creates a new list, which replaces the old one.

The two methods work as follows:

- `listen` wraps the listener in an entry of its own, and creates a new list with this entry at the end. It returns a function that creates a new list without the entry.
- `announce` takes the current list and calls every listener in it, in order. If the list is replaced in the meantime, the announcement continues with the one that it started with.

The entry is needed because the same function can be added twice. The function alone wouldn't tell which of the two to remove, but each entry is a different object. Removing an entry that's no longer in the list changes nothing, so the returned function can safely be called twice.

Suppose that a banner, a sound and a log are listening, and the banner removes itself when it's called:

| Call | If the list were changed               | With a new list |
| ---- | -------------------------------------- | --------------- |
| 1    | banner, and the sound moves to index 0 | banner          |
| 2    | index 1, which is now the log          | sound           |
| 3    |                                        | log             |

If the list were changed in place, the sound would never get the announcement.

### A follow-up question

Answer out loud before you open the points: **what happens to the other listeners when one of them throws an error?**

<details>
<summary>What a good answer covers</summary>

- **What happens:** The loop stops. Listeners further down never hear the announcement, and the error lands in the code that called `announce`, which has nothing to do with it.
- **The fix:** Catch the errors of each call separately, report them, and continue with the next listener. The browser does the same for its own events: it reports the error, and the other listeners still run.
- **Asynchronous listeners:** Their errors aren't caught this way, because `announce` doesn't wait for them to finish. Either each listener handles its own errors, or `announce` has to wait for all of them.
- **Listeners that nobody removes:** The list keeps them, and everything they refer to, in memory. That's a common **memory leak**, and the reason `listen` returns a function that removes the listener.

</details>
