The returned function has to guarantee that there's never more than one request in flight for the same key, and that every caller gets the result of that request. A request is **in flight** from the moment it's sent until its response arrives.

The solution uses **request deduplication**, a technique that lets callers who ask for the same thing at the same time share one request. A map stores the promise of each request in flight under its key. Storing the user instead wouldn't help, because all the callers ask before the user has arrived. The promise exists from the start, and any number of callers can wait for it.

On every call, the returned function does the following:

1. If the map has a promise for the key, return it.
2. Otherwise, call `load` and add a `finally` handler to its promise, which removes the key from the map when the request is over.
3. Store the promise that `finally` returns in the map, and return it.

There's no `await` between these steps, so no other call can run in between and send a second request.

The handler is in `finally` because it has to run after a failure as well. Otherwise, a rejected promise would stay in the map, and every later call would get the old error. `finally` returns a new promise, and that's the one to store. If the original were stored, a failed request would also reject the new promise, which nobody handles, and that causes an unhandled rejection.

| Call        | In the map  | What happens                                   |
| ----------- | ----------- | ---------------------------------------------- |
| the name    | nothing     | the request is sent, and its promise is stored |
| the picture | the promise | the same promise is returned                   |
| the menu    | the promise | the same promise is returned                   |

Libraries such as TanStack Query do this for queries with the same key.

### A follow-up question

Answer out loud before you open the points: **how would you turn this into a cache, and what would you have to decide first?**

<details>
<summary>What a good answer covers</summary>

- **The change:** Keep the response after the request is over, together with the time it arrived. Don't keep failures, or one bad moment lasts as long as the cache.
- **How old can a response be?** A menu can be an hour old. An account balance can't. You can also show the old response at once and fetch a new one behind it, which is called **stale-while-revalidate**.
- **What makes it wrong earlier?** When somebody changes their name, remove that entry. When they sign out, remove everything, or the next person on that computer sees it.
- **What if a request is in flight at that moment?** It may still bring the old name, and the cache would keep it. Give each entry a version that goes up with every change, and don't store the response to a request that started before it.
- **How large may it get?** Without a limit it only grows. A common rule is to evict the entry that was used least recently, called **least recently used** (LRU).
- **Already true today:** Everyone gets the same object. If one caller changes it, the others see the change.

</details>
