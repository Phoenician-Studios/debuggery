Several parts of an app ask for the database connection, and the first one to ask should open it. Write `once`, which wraps a setup function so it runs a single time.

- The first call runs `setup` and returns its result. Every later call returns that same result without running it.
- If `setup` throws, let the error through, and try again on the next call.
- Each function you wrap keeps track of itself.

```ts
const connect = once(() => openDatabase());
connect(); // opens the database
connect(); // returns the same connection
```
