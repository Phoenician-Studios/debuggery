A plain loop reads best: try, return on success, and on failure either give up or wait and go round again.

The `await` in `return await send()` is doing real work. Without it, the function returns the promise before it settles, the `try` block is already over when it rejects, and nothing is retried.

Doubling the wait is called exponential backoff. It gives a struggling service room to recover. If asked what's missing for production, mention adding some randomness to the wait so that many clients don't retry in step, and not retrying errors that will never succeed, such as a 404.

### A follow-up question

Answer out loud before you open the points: **would you wrap every request in `retry`?**

<details>
<summary>What a good answer covers</summary>

- **Only if doing it twice is harmless.** Reading is. Sending an order isn't: the first try may have worked, and only its answer got lost. An operation that has the same effect once or several times is called **idempotent**. An order becomes idempotent when you send an **idempotency key** with it and the server supports that, because it then recognizes the second try.
- **Only if waiting can help.** A timeout, a 503 or a 429 can go away. If the answer has a `Retry-After` header, wait that long. A 400 or a 403 comes back the same every time.
- **Only in one place.** If three layers each try three times, one click turns into 27 requests, and a service that's already in trouble gets the most traffic. Retry in one layer, and let the others pass the error on.
- **Only as long as somebody waits.** The delays add up, so also limit the total time.

</details>
