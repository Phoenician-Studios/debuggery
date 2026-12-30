This problem is a version of **Throttle**, a common interview question.

The returned function has to guarantee that `run` is called at most once every `everyMs` milliseconds, and that the most recent call is never lost.

The solution uses **throttling**, a technique that makes sure that a function runs at most once in a given time, however often it's called. A run at the start of the period is on the **leading edge**, and one at its end is on the **trailing edge**. This solution uses both, so the first stroke is saved right away and the last one is saved too.

It stores two things: whether there's a pause at the moment, and the arguments of the call that's waiting, if there is one.

On every call, it does the following:

1. If there's no pause, run the function and start a pause.
2. If there's a pause, store the arguments. They replace the ones of an earlier call that's still waiting.

When a pause ends, it does the following:

1. If no call is waiting, end the pause, so that the next call runs right away.
2. If a call is waiting, run the function with its arguments, and start a new pause.

The run at the end of a pause has to start a new one. Otherwise, a call one millisecond later would run right after it.

If the strokes in the example come 200 ms apart, this is what happens:

| Time     | Call       | What happens                              |
| -------- | ---------- | ----------------------------------------- |
| 0 ms     | the line   | uploads, and a pause starts               |
| 200 ms   | the circle | waits                                     |
| 400 ms   | the house  | replaces the circle                       |
| 1,000 ms |            | the house uploads, and a new pause starts |

**How it differs from debouncing:** **Debouncing** is a technique that waits until the calls have stopped for a given time, and then runs the function once. If somebody draws for ten minutes without a break, a debounced function saves nothing in that time, and a throttled one saves every second.

### A follow-up question

Answer out loud before you open the points: **the person closes the page while a drawing is still waiting. What happens to it?**

<details>
<summary>What a good answer covers</summary>

- **It's lost.** The timer goes away with the page, so the last call never runs.
- **Save at the last moment:** Listen for `visibilitychange`, and when the page becomes hidden, send what's waiting. It's the last event you can rely on, above all on phones. An ordinary request may be canceled along with the page, so use `fetch` with `keepalive: true`. Its body can't be larger than 64 KiB.
- **A larger drawing:** Keep a copy in the browser after every stroke, for example in IndexedDB, and upload it on the next visit.
- **Another gap:** `throttle` limits how often a save starts, not how long it takes. Two slow uploads can overlap, and the older one may arrive last. Wait for one before you start the next, or send a version number so that the server can refuse the older one.

</details>
