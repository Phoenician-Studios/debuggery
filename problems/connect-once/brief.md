Several parts of an app need the database connection, and the first one to ask should open it. Implement `once`, which wraps a setup function so that it only runs one time.

- **Input:** `setup`, a function without parameters.
- **Output:** a function that runs `setup` on its first call and returns the result. Every later call returns the same result without running `setup` again.
- If `setup` throws an error, the caller gets that error, and the next call tries again.
- Each function that you wrap has a result of its own.

```ts
const connect = once(() => openDatabase());
connect(); // opens the database
connect(); // returns the same connection
```

**Constraints:** `setup` can return anything, including `undefined`. It isn't asynchronous.
