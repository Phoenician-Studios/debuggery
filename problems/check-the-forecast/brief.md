A weather page shows data from another company, and one day they'll change it without telling you. Write `readForecast`, which checks what came in and returns it as a `Forecast`.

- `city` is a string, `days` is an array, and each day is an object with a `date` (string) and a `high` (number).
- `rain` is a number too, and may be missing.
- If something is wrong, throw an `Error` with the message `<where> should be <what>`. The place is written like `city`, `days[1]` or `days[1].high`, or `forecast` for the whole answer. What it should be is `a string`, `a number`, `an array` or `an object`.
- Report only the first problem, in the order of the interface.
- Return only the fields in `Forecast`. Leave out anything else that was sent along.

```ts
readForecast({ city: 'Porto', days: [{ date: '2027-05-01', high: 21 }] }); // the same, as a Forecast
readForecast({ city: 'Porto', days: [{ date: '2027-05-01', high: '21' }] });
// throws an Error: days[0].high should be a number
```
