A drawing app saves after every stroke, and people draw fast. Write `throttle`, which wraps a function so that it runs at most once every `everyMs` milliseconds.

- The first call runs right away.
- Calls that come less than `everyMs` after a run have to wait. When the time is up, only the most recent one runs. The others are dropped.
- That run starts a new pause of `everyMs`, like any other.
- If nothing came in during a pause, nothing runs at the end of it.

```ts
const save = throttle((drawing: string) => upload(drawing), 1000);
save('a line'); // uploads right away
save('a circle'); // waits, and is then replaced
save('a house'); // uploads one second after the first
```
