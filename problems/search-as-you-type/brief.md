A search box shouldn't send a request for every letter. Write `debounce`, which wraps a function so it runs only once calls have stopped for `waitMs` milliseconds.

- Every new call starts the wait again.
- When it finally runs, it gets the arguments of the most recent call.
- The wrapped function has a `cancel()` method that drops the call that's waiting. If nothing is waiting, `cancel()` does nothing.

```ts
const search = debounce((text: string) => fetchResults(text), 300);
search('de');
search('debug'); // 300 ms later, fetchResults('debug') runs once
```
