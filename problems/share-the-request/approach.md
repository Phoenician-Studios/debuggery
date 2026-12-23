A promise can have as many listeners as you like. So the thing to share is the promise, and it can be handed out long before there's an answer.

Put it in the map right away, before any `await`. If you wait for the answer first and store that, all three callers have already looked and found nothing.

`finally` runs when the request is over, whether it worked or not. If you only clean up after success, one failure stays in the map, and everybody gets that old error until the page is reloaded.

`finally` returns a promise of its own, and that's the one stored here. If you kept the original and called `finally` on the side, a failed request would also reject that second promise. Nobody listens to it, and you'd see an "unhandled rejection".

Libraries such as TanStack Query do this for you, and add a cache.
