The function has to guarantee that it never makes more than the given number of attempts, that each wait is twice as long as the one before, and that the caller gets the error of the last attempt if all of them fail.

The solution uses **exponential backoff**, which multiplies the wait after each failed attempt, usually by two. An overloaded service gets more time to recover that way.

The algorithm works as follows:

1. Call `send` and wait for its result. If it succeeds, return the result.
2. If it fails and there are no attempts left, throw the error.
3. Otherwise, wait, double the time for the next wait, and continue with step 1.

The check in step 2 comes before the wait, so that the caller gets the last error right away.

With three attempts and a first wait of 200 ms, this is what happens if every attempt fails:

| Attempt | After the failure |
| ------- | ----------------- |
| 1       | wait 200 ms       |
| 2       | wait 400 ms       |
| 3       | throw the error   |

Step 1 is written as `return await send()`, and the `await` is necessary. Without it, the function would leave the `try` block before the request has finished, so the `catch` block would never get the error, and there would be no second attempt.

In production, most clients also add **jitter**, which is a random change to each wait, so that many clients don't all try again at the same moment.

### A follow-up question

Answer out loud before you open the points: **would you wrap every request in `retry`?**

<details>
<summary>What a good answer covers</summary>

- **Only if doing it twice is harmless.** Reading data is, but sending an order isn't. The first attempt may have worked, and only its response got lost. An operation that has the same effect once or several times is called **idempotent**. An order becomes idempotent when you send an **idempotency key** with it and the server supports that, because it then recognizes the second attempt.
- **Only if waiting can help.** A timeout, a 503 or a 429 can go away. If the response has a `Retry-After` header, wait that long. A 400 or a 403 comes back the same every time.
- **Only in one place.** If three layers each make three attempts, one click turns into 27 requests, and a service that's already in trouble gets the most traffic. Retry in one layer, and let the others pass the error on.
- **Only as long as somebody waits.** The delays add up, so also limit the total time.

</details>
