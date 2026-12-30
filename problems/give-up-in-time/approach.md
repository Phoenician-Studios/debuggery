This problem is a version of **Promise Time Limit**, a common interview question. In addition, the work has to be canceled when the time is up.

The function has to guarantee that its promise settles as soon as the work is done or the time is up, whichever happens first, and that the signal is only aborted in the second case.

The solution uses `Promise.race` and an `AbortController`. `Promise.race` returns a promise that settles in the same way as the first of the given promises to settle. An `AbortController` has a signal, and aborting the signal tells an asynchronous operation to stop.

The algorithm works as follows:

1. Create the controller, and start a timer for `limitMs` milliseconds. If the timer expires, it rejects a promise with the error `Gave up after 500 ms` and then aborts the signal.
2. Start the work with the signal, and race its promise against the one from step 1.
3. When the race is over, clear the timer, and return the result or throw the error.

| What happens first | The caller gets        | Signal      |
| ------------------ | ---------------------- | ----------- |
| the work succeeds  | its result             | not aborted |
| the work fails     | its error              | not aborted |
| the time is up     | `Gave up after 500 ms` | aborted     |

The signal is needed because `Promise.race` doesn't stop the other promises. Without it, the request would continue, and nobody would use its response.

In step 1, the order matters. An aborted `fetch` rejects with an error of its own, an `AbortError`. If the signal were aborted first, that error would win the race, and the caller wouldn't learn that the time was up.

The timer is cleared in a `finally` block, so it's cleared after an error too. The function also has to `await` the race before it returns. Otherwise, the `finally` block would clear the timer right away, and the time limit would never apply.

For a single `fetch`, the browser has this built in: `fetch(url, { signal: AbortSignal.timeout(500) })`.

### A follow-up question

Answer out loud before you open the points: **the work was a payment, and the time ran out. Has the customer paid, and what do you do next?**

<details>
<summary>What a good answer covers</summary>

- **You can't know.** The request may never have arrived, or the payment went through and only the response was slow. Aborting stops your side from waiting. It doesn't undo anything on the server.
- **Don't just send it again.** The customer could pay twice. Send an **idempotency key** with the payment, from the first attempt on, and the same one every time. A server that supports it then sees that it's the same payment, and does it once.
- **Or ask first:** Look up the payment by your own order number before you try again. "Not found" can also mean "not there yet", so a new attempt still needs the same key. Until you know, tell the customer that it's being checked, not that it failed.
- **How long to wait:** Measure how long the service normally takes, and set the limit above nearly all of those times. It should also be shorter than the time your own caller waits for you.

</details>
