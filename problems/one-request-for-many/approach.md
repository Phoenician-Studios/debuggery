The returned function has to guarantee that calls made without waiting in between share a request, that each id is in it only once, and that every caller gets the value for its own id.

The solution uses **request batching**, a technique that collects several small requests and sends them as one. It's a common way to solve the **N+1 problem**, which is running one query for a list and then another one for each of its N items. In this solution, a batch consists of a set of ids and a promise for the response.

On every call, the function does the following:

1. If there's no open batch, create one, and schedule its request as a microtask. A **microtask** is a short function that runs as soon as the current code has finished, before any timer or click.
2. Add the id to the set of the batch. The set contains each id only once.
3. Wait for the response of the batch, and return the value for the id. If the response doesn't contain it, reject with an error. If the whole request fails, every call that waits for it rejects.

When the microtask runs, it closes the batch and sends one request with all of its ids.

Calls that are made without waiting in between all run before the microtask does, so all of them have added their ids by then. The batch has to be closed at that moment. Otherwise, a later call would join it, although its request has already been sent without the new id.

| What runs           | Ids in the batch                 |
| ------------------- | -------------------------------- |
| `loadPerson('ana')` | ana                              |
| `loadPerson('bo')`  | ana, bo                          |
| the microtask       | sends the request for ana and bo |

Libraries such as DataLoader do this on GraphQL servers, where the N+1 problem is common.

### A follow-up question

Answer out loud before you open the points: **what happens when a page asks for 5,000 ids at once?**

<details>
<summary>What a good answer covers</summary>

- **The problem:** They all go into one request. Servers limit how long a URL or a body can be, and databases limit how many values one query can have. The request can fail, and then all 5,000 calls do.
- **The fix:** Give each request a maximum size, such as 100 ids, and start a new batch when one is full. If a request fails, only its own ids are affected. Limit how many of them run at once, too.
- **Waiting longer to collect more:** A few milliseconds would catch calls that come a little later, and it makes every single call slower.
- **On a server:** Make a new loader for every incoming request. With one loader for everybody, ids from several people can end up in one request that's sent with one person's permissions. It happens only when their calls fall into the same moment, so it's hard to find. A loader that also stores responses would hand them to the wrong people all the time.

</details>
