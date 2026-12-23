A page shows fifty messages, and each one looks up its author by id. That's fifty requests, though the server can return many people at once. Write `createLoader`. It takes a function that fetches many ids in one request and returns a `load` function for a single id.

- Calls to `load` made one after another, without waiting in between, share one request.
- Each id appears once in a request, however many calls asked for it.
- Once a request has gone out, the next call to `load` starts a new one. Don't keep old answers.
- If an id is missing from the answer, only the calls for that id reject. If the whole request fails, every call that was waiting for it rejects.

```ts
const loadPerson = createLoader((ids) => api.people(ids));
const [ana, bo] = await Promise.all([loadPerson('ana'), loadPerson('bo')]);
// one request, for ['ana', 'bo']
```
