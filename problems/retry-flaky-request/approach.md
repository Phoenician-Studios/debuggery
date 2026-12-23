A plain loop reads best: try, return on success, and on failure either give up or wait and go round again.

The `await` in `return await send()` is doing real work. Without it, the function returns the promise before it settles, the `try` block is already over when it rejects, and nothing is retried.

Doubling the wait is called exponential backoff. It gives a struggling service room to recover. If asked what's missing for production, mention adding some randomness to the wait so that many clients don't retry in step, and not retrying errors that will never succeed, such as a 404.
