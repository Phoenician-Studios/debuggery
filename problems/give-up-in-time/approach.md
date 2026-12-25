`Promise.race` does the waiting. The work is on one side, and on the other a promise that can only fail.

Racing alone doesn't stop anything. The promise that lost carries on, and so does the download behind it. That's what the signal is for: `fetch` and many other functions stop when it's aborted.

Clear the timer in `finally`. Otherwise it still goes off after the work is done and aborts a signal that somebody may have passed on. In Node, a forgotten timer also keeps the program from ending.

The order inside the timer matters. Reject first, then abort. An aborted `fetch` fails with an error of its own, "This operation was aborted", and if that wins the race, nobody finds out that it was the time limit.

For `fetch` alone you don't need any of this: `fetch(url, { signal: AbortSignal.timeout(500) })` is built in.

### A follow-up question

Answer out loud before you open the points: **the work was a payment, and the time ran out. Has the customer paid, and what do you do next?**

<details>
<summary>What a good answer covers</summary>

- **You can't know.** The request may never have arrived, or the payment went through and only the answer was slow. Aborting stops your side from waiting. It doesn't undo anything on the server.
- **Don't just send it again.** The customer could pay twice. Send an **idempotency key** with the payment, from the first try on, and the same one every time. A server that supports it then sees that it's the same payment, and does it once.
- **Or ask first:** Look up the payment by your own order number before you try again. "Not found" can also mean "not there yet", so a new try still needs the same key. Until you know, tell the customer that it's being checked, not that it failed.
- **How long to wait:** Measure how long the service normally takes, and set the limit above nearly all of those times. It should also be shorter than the time your own caller waits for you.

</details>
