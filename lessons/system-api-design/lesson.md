> An **API** (application programming interface) is the set of requests that one program lets others make, and what it promises to answer. **API design** is choosing those requests so that callers can rely on them, and both sides can change without breaking each other.

A podcast directory opens its data to other apps. Within a month an app shows some episodes twice and leaves others out, a listener is charged twice for one gift, and nobody dares to rename a field. None of that is a bug in the usual sense. It was all decided when the API was designed.

## Name things, and let the method be the verb

Most web APIs are built around **resources**, the things people ask for, and use HTTP's own [methods](/#/lessons/http) for what to do with them. This style is called REST.

- `GET /shows/12/episodes` lists the episodes of a show.
- `GET /episodes/88` gets one.
- `POST /shows/12/episodes` adds one.
- `PATCH /episodes/88` changes some of its fields.
- `DELETE /episodes/88` removes it.

An address like `/getEpisodes` says the verb twice, and the next person has to guess whether it's `/fetchShow` or `/getShow`. With resources, someone who has seen two calls can guess the third.

In a design, write the calls down before you draw anything. Four or five are enough. They show what has to be found by what, and that decides how you store it.

## Don't return everything

A show can have 3,000 episodes, so the answer comes in pages. The obvious way is to say how many to skip, called **offset pagination**. Watch what happens when an episode comes out while someone is reading.

```ts
let episodes = [6, 5, 4, 3, 2, 1]; // newest first

const skip = (offset: number) => episodes.slice(offset, offset + 3);
const after = (last: number) => episodes.filter((id) => id < last).slice(0, 3);

const first = skip(0);
console.log('first page:', first);

episodes = [7, ...episodes];
console.log('offset 3:', skip(3));
console.log('after 4:', after(4));
```

```output
first page: [ 6, 5, 4 ]
offset 3: [ 4, 3, 2 ]
after 4: [ 3, 2, 1 ]
```

Everything moved down by one, so episode 4 came twice. If one had been removed, the reader would have missed one. **Cursor pagination** says where the last page ended, and asks for what comes after. New episodes don't disturb it. It's also quicker far down the list, because with an offset most databases read all the rows they skip.

The cost is that you can't jump to page 40. For a list that somebody scrolls, that's fine. For a small table with page numbers, use the offset.

The place where the page ended has to be exact. Two episodes can come out at the same minute.

```ts
const episodes = [
  { id: 4, at: '09:00' },
  { id: 3, at: '08:00' },
  { id: 2, at: '08:00' },
  { id: 1, at: '07:00' },
];
const last = episodes[1]!; // the first page ended here

const byTime = episodes.filter((episode) => episode.at < last.at);
const byTimeAndId = episodes.filter(
  (episode) => episode.at < last.at || (episode.at === last.at && episode.id < last.id),
);

console.log(
  'after 08:00:',
  byTime.map((episode) => episode.id),
);
console.log(
  'after 08:00 and id 3:',
  byTimeAndId.map((episode) => episode.id),
);
```

```output
after 08:00: [ 1 ]
after 08:00 and id 3: [ 2, 1 ]
```

Sorting by time alone loses episode 2. Put something unique at the end of the sort, such as the id, and put both in the cursor. Send it as one piece of text that callers pass back without looking inside. Then you can change what's in it later.

## Make a second try safe

A caller that gets no answer will try again. Reading twice does no harm. `PUT` and `DELETE` are [idempotent](/#/lessons/system-idempotency) by definition: twice leaves things the same as once. `POST` isn't, so a gift could be charged twice. Let the caller send an **idempotency key**, a random text made once for each gift, and answer a repeat with the first result.

## One shape for every error

Use the status code for the kind of problem: 400 when the request is wrong, 401 when you don't know who's asking, 403 when they may not, 404 when it isn't there, 429 when they ask too often, and 500 when it's your fault. Then say the rest in a body that always looks the same. There's a standard for it, called problem details (RFC 9457), sent with the content type `application/problem+json`.

```ts
const problem = {
  type: 'https://example.com/problems/title-too-long',
  title: 'The title is too long',
  status: 400,
  detail: 'A title can have 200 characters, and this one has 260.',
};

const titleTooLong = 'https://example.com/problems/title-too-long';
if (problem.type === titleTooLong) console.log('mark the title field');
console.log('show:', problem.detail);
```

```output
mark the title field
show: A title can have 200 characters, and this one has 260.
```

Programs decide by `type`, which never changes. People read `detail`, and you can reword it whenever you like. If programs have to search in a sentence, they break the day somebody fixes a typo.

## Change it without breaking anyone

Once others use the API, you can't see their code. Adding a field or a new call is safe, as long as callers ignore what they don't know. Say so on the first day. Removing or renaming a field breaks them, and so does a new field that callers must send, or a number that turns into a text.

To rename a field, send both for a while, tell people, and watch who still uses the old one. When a change can't be made that way, add a new **version**, such as `/v2/`, and keep the first running until callers have moved. Every version is one more to look after, so make it the last resort.

## What to weigh up

- **Who calls it?** If your own pages are the only callers and you release both together, you can change it any day. With strangers, every detail is a promise, even the ones you never wrote down.
- **One big answer or many small ones?** A phone that needs six calls for one screen is slow. An answer that carries everything is slow for those who need one field. Look at what the screens need.
- **May this caller see this one?** Being signed in isn't enough. Check it for each resource, or somebody will change the 88 in the address to 89 and read a stranger's data.
- **Give every list a limit from the start.** Adding one later breaks callers who count on getting it all.
- **Not everything answers at once.** For work that takes minutes, answer 202 with an address where the caller can ask how it's going. [Message queues](/#/lessons/system-queues) do the rest.
- **REST isn't the only style.** With GraphQL the caller names the fields it wants. With gRPC, services call each other in a compact format from a shared definition. Both cost more tooling, and for a public API plain HTTP is what everybody can already use.

**Try it:** in the first example, remove episode 5 between the two pages, and don't add 7. What does each way return now?

## Explain it

Answer out loud before you open the points: **other companies will use your API. What do you decide before you build it?**

<details>
<summary>What a good answer covers</summary>

- Resources in the address, and the HTTP method says what to do.
- Lists come in pages with a limit. A cursor holds the sort value and a unique id, because an offset repeats or skips items when the list changes.
- An idempotency key for calls that create something, so a retry is safe.
- One format for errors, with a code that programs can rely on.
- Who may see what, checked for each resource.
- New fields are safe to add. Removing or renaming one needs time, or a new version.

</details>
