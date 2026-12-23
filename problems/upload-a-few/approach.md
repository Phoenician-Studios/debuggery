Start `limit` workers that share one counter. Each takes the next index, waits for its own item, then comes back for more. When the counter runs out, they all finish and `Promise.all` settles.

Sharing `next` between async functions is safe here because JavaScript runs one piece of code at a time and only switches at an `await`. Reading the counter and adding to it happen with no `await` in between, so two workers never take the same item.

`Promise.all` rejects as soon as one worker does, but it can't stop the others. That's what `failed` is for: each worker checks it before taking another item.

Cutting the list into groups is the tempting shortcut. It respects the limit, but each group is as slow as its slowest member.
