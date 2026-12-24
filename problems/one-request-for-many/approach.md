Each group has two parts: the ids collected so far, and a promise for the answer that everyone in the group shares.

The promise is what delays the request. Its `.then` runs as soon as the current code has finished, so every `load` called in the same go gets its id in first. Closing the group _before_ fetching matters: anything that calls `load` from then on needs a new request, because this one has already left.

Libraries such as DataLoader do this for GraphQL servers, where it's the usual cure for one query per row. They also remember answers. This version doesn't, which keeps it simple and never shows old data. If you're asked to add it, talk about when a remembered answer should be thrown away.

### A follow-up question

Answer out loud before you open the points: **what happens when a page asks for 5,000 ids at once?**

<details>
<summary>What a good answer covers</summary>

- **The problem:** They all go into one request. Servers limit how long an address or a body may be, and databases limit how many values one query can have. The request can fail, and then all 5,000 calls do.
- **The fix:** Give each request a maximum size, such as 100 ids, and start a new group when one is full. If a request fails, only its own ids are affected. Limit how many of them run at once, too.
- **Waiting longer to collect more:** A few milliseconds would catch calls that come a little later, and it makes every single call slower.
- **On a server:** Make a new loader for every incoming request. With one loader for everybody, ids from several people can end up in one request that's sent with one person's permissions. It happens only when their calls fall into the same moment, so it's hard to find. A loader that also remembers answers would hand them to the wrong people all the time.

</details>
