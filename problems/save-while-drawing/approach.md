There are two states: free, and in a pause. `waiting` holds the latest call that came in during a pause, and `isPausing` says whether there is one.

`runNow` is the only place where the function runs, and it always starts a pause. When the pause ends, either something is waiting and it goes through `runNow` again, or the state goes back to free. Sending both kinds of run through the same function is what gets the third rule right. If the run at the end of a pause doesn't start a new one, a call that comes just after it runs immediately, and you've saved twice in a moment.

The last call matters most. A version that simply ignores calls during the pause is only a few lines long, and it loses the final stroke: the person stops drawing, and what they see isn't what was saved.

Debouncing would wait until the drawing stops. Somebody who draws for ten minutes without a break would have nothing saved.

### A follow-up question

Answer out loud before you open the points: **the person closes the page while a drawing is still waiting. What happens to it?**

<details>
<summary>What a good answer covers</summary>

- **It's lost.** The timer goes away with the page, so the last call never runs.
- **Save at the last moment:** Listen for `visibilitychange`, and when the page becomes hidden, send what's waiting. It's the last event you can rely on, above all on phones. An ordinary request may be canceled along with the page, so use `fetch` with `keepalive: true`. Its body can't be larger than 64 KiB.
- **A larger drawing:** Keep a copy in the browser after every stroke, for example in IndexedDB, and upload it on the next visit.
- **Another gap:** `throttle` limits how often a save starts, not how long it takes. Two slow uploads can overlap, and the older one may arrive last. Wait for one before you start the next, or send a version number so that the server can refuse the older one.

</details>
