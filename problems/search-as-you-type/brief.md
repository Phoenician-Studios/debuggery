A search box shouldn't send a request for every letter. Implement `debounce`, which wraps a function so that it only runs when there have been no calls for a while.

- **Input:** `run`, the function to wrap, and `waitMs`, how many milliseconds have to pass after the last call.
- **Output:** a function that you call in place of `run`. Every call starts the wait again. When the wait is over, `run` is called with the arguments of the most recent call.
- The returned function has a method `cancel()`, which drops the call that's waiting. If none is waiting, it does nothing.
- Functions that you wrap separately don't affect each other.

```ts
const search = debounce((text: string) => fetchResults(text), 300);
search('de');
search('debug'); // 300 ms later, fetchResults('debug') runs once
```

The second call comes before the 300 ms are over, so there's never a request for `de`.

**Constraints:** `waitMs` is at least 1. Nobody needs the result of `run`.
