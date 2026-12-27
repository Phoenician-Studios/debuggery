A drawing app saves after every stroke, and people draw fast. Implement `throttle`, which wraps a function so that it runs at most once in a certain time.

- **Input:** `run`, the function to wrap, and `everyMs`, the shortest time between two runs in milliseconds.
- **Output:** a function that you call in place of `run`. The first call runs right away and starts a pause of `everyMs`.
- Calls during a pause have to wait. When the pause ends, only the most recent one runs, and the others are dropped. That run starts a new pause.
- If there was no call during a pause, nothing runs at its end, and the next call runs right away.

```ts
const save = throttle((drawing: string) => upload(drawing), 1000);
save('a line'); // uploads right away
save('a circle'); // has to wait
save('a house'); // replaces the circle, and uploads one second after the line
```

**Constraints:** `everyMs` is at least 1. Nobody needs the result of `run`.
