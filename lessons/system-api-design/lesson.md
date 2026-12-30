> An **API** (application programming interface) is the set of requests that one program lets others make, together with what it promises to return. **API design** is the work of choosing them so that callers can rely on them, and both sides can change without breaking each other.

A podcast directory opens its data to other apps. Within a month, an app shows some episodes twice and leaves out others, a listener is charged twice for one gift, and nobody dares to rename a field. There's no bug in the usual sense. All of it was decided when the API was designed, and it's hard to correct now, because other people's code depends on it.

## Resources and methods

Many web APIs are built around **resources**, which are the things that callers ask for, such as a show or an episode. The URL names the resource, and the [HTTP method](/lessons/http) says what to do with it. This style is called **REST**:

- `GET /shows/12/episodes` returns the episodes of a show.
- `GET /episodes/88` returns one episode.
- `POST /shows/12/episodes` adds one.
- `PATCH /episodes/88` changes some of its fields.
- `DELETE /episodes/88` deletes it.

With a URL such as `/getEpisodes`, the next developer has to guess whether shows are under `/getShows` or `/fetchShow`. With resources, somebody who has seen two endpoints can guess the third.

In a design, write down the endpoints before you draw anything. Four or five are enough. They show how each piece of data has to be found, and that decides how you store it.

## Pagination

A show can have 3,000 episodes, so the response has to be split into pages. The obvious way is to say how many episodes to skip, which is called **offset pagination**. The other way is to say where the last page ended, which is called **cursor-based pagination**. Here somebody reads the first page, a new episode is published, and then they ask for the next page:

```ts
let episodes = [6, 5, 4, 3, 2, 1]; // ids, newest first
const pageSize = 3;

const byOffset = (offset: number) => episodes.slice(offset, offset + pageSize);
const byCursor = (last: number) => episodes.filter((id) => id < last).slice(0, pageSize);

console.log('First page:', byOffset(0));

episodes = [7, ...episodes];
console.log('Next page, skipping 3:', byOffset(3));
console.log('Next page, after episode 4:', byCursor(4));
```

```output
First page: [ 6, 5, 4 ]
Next page, skipping 3: [ 4, 3, 2 ]
Next page, after episode 4: [ 3, 2, 1 ]
```

The new episode moved all the others down by one, so with an offset, episode 4 comes twice. If an episode had been deleted instead, the reader would have missed one. A cursor isn't affected by either. It's also faster far down the list, because a database such as PostgreSQL still reads all the rows that an offset skips.

In return, you can't jump to page 40. That's fine for a list that people scroll through. For a small table with page numbers, use the offset.

The cursor has to say exactly where the page ended. Suppose that you sort by time, and two episodes were published at the same time. The first page ended with episode 3:

```ts
const episodes = [
  { id: 4, at: '09:00' },
  { id: 3, at: '08:00' },
  { id: 2, at: '08:00' },
  { id: 1, at: '07:00' },
];
const last = { id: 3, at: '08:00' };

const afterTime = episodes.filter(({ at }) => at < last.at);
const afterTimeAndId = episodes.filter(
  ({ id, at }) => at < last.at || (at === last.at && id < last.id),
);

const ids = (page: typeof episodes) => page.map(({ id }) => id);
console.log('After 08:00:', ids(afterTime));
console.log('After 08:00 and episode 3:', ids(afterTimeAndId));
```

```output
After 08:00: [ 1 ]
After 08:00 and episode 3: [ 2, 1 ]
```

With the time alone, episode 2 is lost. So sort by something unique as well, such as the id, and put both in the cursor. Send the cursor as a single string that callers pass back without looking inside. You can then change what's in it later.

## Repeated requests

A caller that gets no response will try again. For `GET`, that does no harm. `PUT` and `DELETE` are [idempotent](/lessons/system-idempotency) by definition, which means that two requests have the same effect as one. `POST` isn't, so a gift could be charged twice. Let the caller send an **idempotency key**, which is a random string that it creates once for each gift. When the same key arrives again, return the first response.

## Errors

The status code says what kind of problem it is:

- 400: the request is wrong.
- 401: you don't know who's asking.
- 403: you know who's asking, and they aren't allowed to do this.
- 404: the resource doesn't exist.
- 429: the caller sends too many requests.
- 500: something went wrong on your side.

The rest belongs in a body that looks the same for every error. There's a standard for it, called **problem details** (RFC 9457), with the content type `application/problem+json`. This is the response to an episode with a title that's too long, and what an app might do with it:

```ts
const titleTooLong = 'https://example.com/problems/title-too-long';

const body = {
  type: titleTooLong,
  title: 'The title is too long',
  status: 400,
  detail: 'A title can have 200 characters, and this one has 260.',
};

console.log('Response status: 400 Bad Request');
console.log('Response body:', JSON.stringify(body, null, 2));

if (body.type === titleTooLong) console.log('The app marks the title field');
console.log('The app shows:', body.detail);
```

```output
Response status: 400 Bad Request
Response body: {
  "type": "https://example.com/problems/title-too-long",
  "title": "The title is too long",
  "status": 400,
  "detail": "A title can have 200 characters, and this one has 260."
}
The app marks the title field
The app shows: A title can have 200 characters, and this one has 260.
```

Programs use `type`, which never changes. People read `detail`, and you can reword it whenever you like. If a program has to search for words in a sentence, it breaks on the day when somebody corrects a typo.

## Changing it later

Once others use your API, you can't see their code. These changes are safe, as long as callers ignore fields that they don't know, so tell them that from the start:

- a new endpoint
- a new field in a response
- a new field in a request, if it's optional

These break callers: removing or renaming a field, requiring a new one, and changing a type, such as from a number to a string.

To rename a field, send both names for a while, tell people about it, and watch who still uses the old one. If that isn't possible, add a new **version**, such as `/v2/`, and keep the first one running until the callers have moved. You have to maintain every version for as long as it's used, so make this the last resort.

## Trade-offs

- **Who calls it.** If your own pages are the only callers and you release both together, you can change the API at any time. With callers you don't know, every detail is a promise, including those that you never wrote down.
- **One large response or many small ones.** A phone that needs six requests for one screen is slow. A response that contains everything is slow for those who need a single field. Look at what the screens need.
- **Who may see what.** It isn't enough that the caller is signed in. Check it for each resource. Otherwise somebody changes the 88 in the URL to 89 and reads the data of another person.
- **How long a list may get.** Give every list a limit from the start. If you add one later, you break the callers who rely on getting everything.
- **What takes longer than a request.** For work that needs minutes, respond with 202 and a URL where the caller can ask for the progress. [Message queues](/lessons/system-queues) do the rest.
- **REST or something else.** With **GraphQL**, the caller names the fields that it wants. With **gRPC**, services call each other in a compact format from a shared definition. Both need more tools, while every caller can already use plain HTTP, which matters most for a public API.

**Try it:** in the first example, remove episode 5 between the two pages instead of adding 7. What does each way return now?

## Explain it

Answer out loud before you open the points: **other companies will use your API. What do you decide before you build it?**

<details>
<summary>What a good answer covers</summary>

- The URL names a resource, and the HTTP method says what to do with it.
- Lists come in pages with a limit. A cursor contains the sort value and a unique id, because an offset repeats or skips items when the list changes.
- An idempotency key for requests that create something, so that a retry is safe.
- One format for errors, with a type that programs can rely on.
- Who may see what, checked for each resource.
- New fields are safe to add. Removing or renaming one needs time, or a new version.

</details>
