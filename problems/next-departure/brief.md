A travel app has all departures of a network in one sorted list, and searches it thousands of times a second. Implement `nextDeparture`, which finds the first departure at or after a certain minute.

- **Input:** `departures`, in minutes since the start of the year, the earliest first, and `minute`, the time to search from.
- **Output:** the first departure that isn't before `minute`, or `undefined` if there's none.

```ts
nextDeparture([15, 30, 45, 60], 31); // 45
nextDeparture([15, 30, 45, 60], 61); // undefined
```

**Constraints:** There are up to 1,000,000 departures, and several can be at the same minute. Going through the list from the start is too slow. One of the tests counts how many departures you look at, and allows 30 for a list of 1,000.
