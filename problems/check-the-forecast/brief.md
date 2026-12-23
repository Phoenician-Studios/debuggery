A weather page shows data from another company, and one day they'll change it without telling you. Write `readForecast`, which checks what came in and returns it as a `Forecast`.

- `city` is a text, `days` is a list, and each day has a `date` (text) and a `high` (number).
- `rain` is a number too, and may be missing.
- If something is wrong, throw an `Error` that says where and what it should be, such as `days[1].high should be a number`. Report the first problem, in the order of the interface. For the whole answer, say `forecast should be an object`.
- Return only the fields in `Forecast`. Leave out anything else that was sent along.

```ts
readForecast({ city: 'Porto', days: [{ date: '2027-05-01', high: 21 }] }); // the same, as a Forecast
readForecast({ city: 'Porto', days: [{ date: '2027-05-01', high: '21' }] }); // throws
```
