A travel app has the departures of a whole network in one sorted list, in minutes since the start of the year. It holds millions of them, and the app asks thousands of times a second. Write `nextDeparture`, which returns the first departure at or after `minute`.

- If nothing leaves any more, return `undefined`.
- Several departures can be at the same minute.
- Looking through the list from the start is too slow. A list of 1,000 should take about 10 looks, and a list of a million about 20.

```ts
nextDeparture([15, 30, 45, 60], 31); // 45
nextDeparture([15, 30, 45, 60], 61); // undefined
```
