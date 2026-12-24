The returned function closes over a variable that remembers what happened. The state here is one of two things, "not run" or "ran, with this result", and holding the result in a small object says that directly. `null` means it hasn't run, and an object means it has, even if the value inside is `undefined`.

The assignment happens after `setup()` returns. If `setup` throws, the line never completes, the state stays `null`, and the next call tries again without any `try`/`catch`.

That only works for a `setup` that finishes before it returns. An async one hands back a promise straight away, and you'd remember that promise even if it fails later.

### A follow-up question

Answer out loud before you open the points: **what would you change if `setup` were asynchronous?**

<details>
<summary>What a good answer covers</summary>

- **What to remember:** The promise, and right away. Callers that arrive while the connection is still opening then wait for the same one. If you store the result once it's there, each of them opens a connection of its own.
- **When it fails:** Forget the promise, so that the next call tries again. Everyone who was already waiting gets the error.
- **What it doesn't solve:** A connection that opened well can break an hour later. `once` would keep returning it. A connection pool checks its connections and replaces them.

```ts
let opening: Promise<Connection> | null = null;

function connect(): Promise<Connection> {
  opening ??= openConnection().catch((error: unknown) => {
    opening = null;
    throw error;
  });
  return opening;
}
```

</details>
