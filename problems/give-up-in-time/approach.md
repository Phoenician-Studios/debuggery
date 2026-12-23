`Promise.race` does the waiting. The work is on one side, and on the other a promise that can only fail.

Racing alone doesn't stop anything. The promise that lost carries on, and so does the download behind it. That's what the signal is for: `fetch` and many other functions stop when it's aborted.

Clear the timer in `finally`. Otherwise it still goes off after the work is done and aborts a signal that somebody may have passed on. In Node, a forgotten timer also keeps the program from ending.

The order inside the timer matters. Reject first, then abort. An aborted `fetch` fails with an error of its own, "This operation was aborted", and if that wins the race, nobody finds out that it was the time limit.

For `fetch` alone you don't need any of this: `fetch(url, { signal: AbortSignal.timeout(500) })` is built in.
