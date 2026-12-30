A page shows fifty messages, and each of them loads its author by id. That's fifty requests, although the server can return many people at once. Implement `createLoader`, which combines calls for single ids into one request.

- **Input:** `fetchMany`, a function that takes a list of ids and returns a promise for a `Map` with what it found.
- **Output:** a function `load(id)`, which returns a promise for a single value.
- Calls that are made one after another, without waiting in between, share a request. Each id is in it once, even if several calls ask for it.
- When a request has been sent, the next call starts a new one. Results aren't cached.
- If an id isn't in the `Map`, only the calls for that id reject. If the whole request fails, every call that shared it rejects.

```ts
const loadPerson = createLoader((ids) => api.people(ids));
const [ana, bo] = await Promise.all([loadPerson('ana'), loadPerson('bo')]);
// one request, for ['ana', 'bo']
```

**Constraints:** A value can be anything, including an empty string.
