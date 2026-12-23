A weather service drops a request now and then, and asking again usually works. Write `retry`, which calls an async function until it succeeds or runs out of attempts.

- `attempts` is the total number of tries, including the first. It's at least 1.
- Wait `delayMs` before the second try, and double the wait before each one after that.
- Return the result as soon as one try succeeds.
- If every try fails, reject with the error from the last one, without waiting any longer.

```ts
const forecast = await retry(() => fetchForecast('Dallas'), { attempts: 3, delayMs: 200 });
// tries right away, then after 200 ms, then after another 400 ms
```
