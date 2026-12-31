This problem is a version of **Promise Pool**, a common interview question.

The function has to guarantee that there are never more than `limit` items in progress, that the next one starts as soon as another is finished, and that no new one starts after a failure.

The solution uses a **worker pool**, which is a fixed number of workers that each take the next task when they've finished one, so no more than that many tasks run at once. In this solution, the workers are calls of an asynchronous function, and not threads.

The algorithm starts `limit` workers, or fewer if there are fewer items. Each worker does the following:

1. If there are no items left, or if another worker has failed, stop.
2. Take the next item, and increase the shared counter that holds its index.
3. Process the item, and store the result at the same index in the list of results.
4. If that fails, set a shared flag, so that the other workers stop, and throw the error.
5. Continue with step 1.

`Promise.all` waits for all the workers. It rejects as soon as one of them fails, but it doesn't stop the others, and that's why they need the flag.

Two workers never take the same item. JavaScript only continues with another asynchronous function when the current one reaches an `await` or finishes, and neither happens between reading the counter and increasing it. Because each result is stored at the index of its item, the results are in the right order, no matter which item is finished first.

With a limit of 2 and a slow first photo, the workers share the photos like this:

| Worker 1      | Worker 2 |
| ------------- | -------- |
| photo 1       | photo 2  |
| still photo 1 | photo 3  |
| still photo 1 | photo 4  |

**Why it's faster than fixed groups:** Another way to respect the limit is to split the items into groups of `limit` and to wait for each group. Every group then takes as long as its slowest item, and the other places stay empty until it's finished. A worker pool fills each place right away.

### A follow-up question

Answer out loud before you open the points: **one of the 200 photos fails. Is stopping the right thing to do?**

<details>
<summary>What a good answer covers</summary>

- **For photos, probably not.** They don't depend on each other. Finish the rest, and tell the person which one didn't work.
- **How:** Catch each error where it happens, and return an entry for every photo that says whether it worked. `Promise.allSettled` returns its results in that form, but it doesn't limit how many run at once.
- **Then try only the failed ones again.** The server may have received a photo whose response got lost, so send an id for each one, so that it isn't stored twice.
- **When stopping is right:** If the results are only useful together, or if every other one would fail as well, such as after the person was signed out.
- **Which limit to choose:** Measure it. With HTTP/1.1, browsers open about six connections to one server, so a higher limit only makes the rest wait there.

</details>
