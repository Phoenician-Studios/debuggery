Now and then, a weather service doesn't respond, and asking again usually works. Implement `retry`, which calls an asynchronous function until it succeeds or until there are no attempts left.

- **Input:** `send`, the function to call, and two options: `attempts`, how many times to call it in total, including the first time, and `delayMs`, how long to wait before the second attempt.
- **Output:** a promise for the result of the first attempt that succeeds.
- Double the wait before each further attempt.
- If every attempt fails, reject with the error of the last one. Don't wait after that one.

```ts
const forecast = await retry(() => fetchForecast('Dallas'), { attempts: 3, delayMs: 200 });
// tries right away, then after 200 ms, then after another 400 ms
```

**Constraints:** `attempts` is at least 1.
