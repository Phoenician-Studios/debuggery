A weather page gets its data from another company, which could change the format without telling you. Implement `readForecast`, which checks the data and returns it as a `Forecast`.

- **Input:** `data`, which can be anything.
- **Output:** a `Forecast`. The interface in the starter code shows its fields, and `rain` is optional. Leave out any other field that was sent.
- If something is wrong, throw an `Error` with the message `<where> should be <what>`. Check the fields in the order of the interface, and report the first problem.

The place is `forecast` for the data as a whole, or a path such as `city`, `days[1]` or `days[1].high`. What it should be is `a string`, `a number`, `an array` or `an object`.

```ts
readForecast({ city: 'Porto', days: [{ date: '2027-05-01', high: 21 }], id: 7 });
// { city: 'Porto', days: [{ date: '2027-05-01', high: 21 }] }

readForecast({ city: 'Porto', days: [{ date: '2027-05-01', high: '21' }] });
// throws an Error: days[0].high should be a number
```

**Constraints:** The data comes from JSON, and `days` can be empty.
