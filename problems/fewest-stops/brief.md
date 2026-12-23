A train map is a list of connections between neighbouring stations. Write `findRoute`, which returns the stations on the route with the fewest stops, including the first and the last.

- Trains run both ways on every connection.
- If you're already there, the route is that one station.
- If there's no way to get there, return `null`.
- If two routes are equally short, either is fine.

```ts
const map = [
  ['Harbour', 'Market'],
  ['Market', 'Museum'],
  ['Museum', 'Airport'],
  ['Market', 'Airport'],
] as const;
findRoute(map, 'Harbour', 'Airport'); // ['Harbour', 'Market', 'Airport']
```
