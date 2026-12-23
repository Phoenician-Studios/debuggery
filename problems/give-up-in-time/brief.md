A page calls a service that sometimes hangs for minutes. Write `withTimeLimit`, which runs some work and gives up when it takes longer than `limitMs`.

- If the work finishes in time, return its result. If it fails in time, pass on its own error.
- If the time runs out, fail with an `Error` whose message is `Gave up after 500 ms`, with the real number in it.
- `work` gets an `AbortSignal`. When the time runs out, abort it, so the work can stop too.
- When the work is done in time, the signal must never be aborted, not even later.

```ts
const user = await withTimeLimit((signal) => fetchUser('7', { signal }), 500);
```
