A promise can have as many listeners as you like. So the thing to share is the promise, and it can be handed out long before there's an answer.

Put it in the map right away, before any `await`. If you wait for the answer first and store that, all three callers have already looked and found nothing.

`finally` runs when the request is over, whether it worked or not. If you only clean up after success, one failure stays in the map, and everybody gets that old error until the page is reloaded.

`finally` returns a promise of its own, and that's the one stored here. If you kept the original and called `finally` on the side, a failed request would also reject that second promise. Nobody listens to it, and you'd see an "unhandled rejection".

Libraries such as TanStack Query do this for you, and add a cache.

### A follow-up question

Answer out loud before you open the points: **how would you turn this into a cache, and what would you have to decide first?**

<details>
<summary>What a good answer covers</summary>

- **The change:** Keep the answer after the request is over, together with the time it arrived. Don't keep failures, or one bad moment lasts as long as the cache.
- **How old may an answer be?** A menu can be an hour old. An account balance can't. You can also show the old answer at once and fetch a new one behind it, which is called **stale-while-revalidate**.
- **What makes it wrong earlier?** When somebody changes their name, remove that entry. When they sign out, remove everything, or the next person on that computer sees it.
- **What if a request is under way at that moment?** It may still bring the old name, and the cache would keep it. Give each entry a version that goes up with every change, and don't store an answer to a request that started before it.
- **How large may it get?** Without a limit it only grows. A common rule is to drop what wasn't used for the longest time, called **least recently used** (LRU).
- **Already true today:** Everyone gets the same object. If one caller changes it, the others see the change.

</details>
