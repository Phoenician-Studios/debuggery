An app for a train network shows people the route with the fewest stops. Implement `findRoute`, which finds that route.

- **Input:** `connections`, a list of pairs of neighboring stations, and the names of two stations, `from` and `to`. Trains run in both directions.
- **Output:** the stations on the route in order, including the first and the last, or `null` if there's no way to get there.
- If `from` and `to` are the same, the route is that one station.
- If several routes have the fewest stops, you can return any of them.

```ts
const map = [
  ['Harbor', 'Market'],
  ['Market', 'Museum'],
  ['Museum', 'Airport'],
  ['Market', 'Airport'],
] as const;
findRoute(map, 'Harbor', 'Airport'); // ['Harbor', 'Market', 'Airport']
```

The route through the museum gets there too, but it has one more stop.

**Constraints:** There are up to 1,000 connections.
