The name, the picture and the menu on a page all need the signed-in user, and each asks for it on its own. That's three requests for the same thing at the same moment. Write `shareRequests`, which wraps a loading function so that callers who ask for the same key at the same time share one request.

- While a request for a key is under way, everyone who asks for that key gets its result.
- Different keys have nothing to do with each other.
- Once a request is over, the next call starts a new one. This isn't a cache.
- If a request fails, everyone who shared it gets the error. The next call tries again.

```ts
const loadUser = shareRequests((id: string) => fetchUser(id));
await Promise.all([loadUser('7'), loadUser('7'), loadUser('7')]); // one request
await loadUser('7'); // a second one
```
