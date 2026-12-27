The name, the picture and the menu on a page all need the signed-in user, and each of them loads it on its own. That's three requests for the same data at the same moment. Implement `shareRequests`, which wraps a loading function so that calls for the same key can share a request.

- **Input:** `load`, a function that takes a key and returns a promise.
- **Output:** a function that you call in place of `load`. While a request for a key is under way, every call for that key gets the result of that request.
- Requests for different keys don't affect each other.
- When a request is over, the next call for its key starts a new one. Results aren't cached.
- If a request fails, every call that shared it gets the error, and the next call tries again.

```ts
const loadUser = shareRequests((id: string) => fetchUser(id));
await Promise.all([loadUser('7'), loadUser('7'), loadUser('7')]); // one request
await loadUser('7'); // a second one
```

**Constraints:** Keys are strings or numbers.
