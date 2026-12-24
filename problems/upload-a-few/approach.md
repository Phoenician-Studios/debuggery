Start `limit` workers that share one counter. Each takes the next index, waits for its own item, then comes back for more. When the counter runs out, they all finish and `Promise.all` settles.

Sharing `next` between async functions is safe here because JavaScript runs one piece of code at a time and only switches at an `await`. Reading the counter and adding to it happen with no `await` in between, so two workers never take the same item.

`Promise.all` rejects as soon as one worker does, but it can't stop the others. That's what `failed` is for: each worker checks it before taking another item.

Cutting the list into groups is the tempting shortcut. It respects the limit, but each group is as slow as its slowest member.

### A follow-up question

Answer out loud before you open the points: **one of the 200 photos fails. Is stopping the right thing to do?**

<details>
<summary>What a good answer covers</summary>

- **For photos, probably not.** They don't depend on each other. Finish the rest, and tell the person which one didn't work.
- **How:** Catch each error where it happens, and return an entry for every photo that says whether it worked. `Promise.allSettled` returns its results in that form, but it doesn't limit how many run at once.
- **Then try only the failed ones again.** The server may have received a photo whose answer got lost, so send an id for each one, so that it isn't stored twice.
- **When stopping is right:** If the results are only useful together, or if every other one would fail as well, such as after the person was signed out.
- **Which limit to choose:** Measure it. With HTTP/1.1, browsers open about six connections to one server, so a higher limit only makes the rest wait there.

</details>
