A page calls a service that sometimes takes minutes to respond. Implement `withTimeLimit`, which runs some work and gives up if it takes too long.

- **Input:** `work`, an asynchronous function that takes an `AbortSignal`, and `limitMs`, how many milliseconds it can take.
- **Output:** a promise for the result of `work`. If `work` fails in time, the promise rejects with the same error.
- When the time is up, reject with an `Error` whose message is `Gave up after 500 ms`, with the real limit in place of 500. Abort the signal too, so that the work can stop.
- If the work is done in time, never abort the signal, not even later.

```ts
const user = await withTimeLimit((signal) => fetchUser('7', { signal }), 500);
```

If `fetchUser` finishes within half a second, `user` is its result. Otherwise the request is canceled, and this line throws the error.

**Constraints:** `limitMs` is at least 1. The work may ignore the signal, or fail with an error of its own when it's aborted.
