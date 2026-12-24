> **Fan-out** is delivering one event to everyone who should see it. One post, for example, has to reach the feed of every follower.

A site for birdwatchers shows you what the people you follow have spotted, newest first. It started with one query: find who I follow, get their sightings, sort them by time. With a thousand members that was quick. Now some people follow 500 others, and their page takes three seconds to open.

Somebody has to collect those sightings. What you choose is when: each time a page is opened, or once, when the sighting is posted.

- **Fan-out on read**, or the pull model, saves a post once and collects the feed when someone opens it.
- **Fan-out on write**, or the push model, copies the post into every follower's feed right away. Opening the feed is then a single lookup.

```ts
interface Post {
  id: number;
  author: string;
  text: string;
}
const follows: Record<string, string[]> = { Mia: ['Ana', 'Raj'], Tom: ['Ana'] }; // Mia follows two

const postsBy = new Map<string, Post[]>();
const feedOf = new Map<string, Post[]>();
const add = (lists: Map<string, Post[]>, key: string, post: Post) =>
  lists.set(key, [post, ...(lists.get(key) ?? [])]);

function publish(post: Post) {
  add(postsBy, post.author, post);
  // On write: one more copy for each follower.
  for (const [reader, authors] of Object.entries(follows)) {
    if (authors.includes(post.author)) add(feedOf, reader, post);
  }
}

function collectFeed(reader: string) {
  // On read: one lookup for each person they follow, and then sort.
  const posts = (follows[reader] ?? []).flatMap((author) => postsBy.get(author) ?? []);
  return posts.sort((a, b) => b.id - a.id);
}

publish({ id: 1, author: 'Ana', text: 'A heron by the canal' });
publish({ id: 2, author: 'Raj', text: 'Two owls' });

const texts = (posts: Post[] = []) => posts.map(({ text }) => text);
console.log('collected on read:', texts(collectFeed('Mia')));
console.log('copied on write:  ', texts(feedOf.get('Mia')));
```

```output
collected on read: [ 'Two owls', 'A heron by the canal' ]
copied on write:   [ 'Two owls', 'A heron by the canal' ]
```

The feed is the same. The work is done at a different time, and a different number of times.

## Count both

Which one is cheaper depends on how often people read, how often they post, and how many follow whom.

```ts
const postsADay = 100_000;
const feedsOpenedADay = 5_000_000;
const followersEach = 200; // so on average people follow 200 others too

const show = (what: string, amount: number) => console.log(what, amount.toLocaleString('en-US'));
show('on read, lookups a day: ', feedsOpenedADay * followersEach);
show('on write, copies a day: ', postsADay * followersEach);
show('on write, lookups a day:', feedsOpenedADay);
```

```output
on read, lookups a day:  1,000,000,000
on write, copies a day:  20,000,000
on write, lookups a day: 5,000,000
```

People open feeds far more often than they post, so doing the work on write is 40 times cheaper here. It also moves the work to where nobody waits for it: the post is saved, the author gets an answer, and a [message queue](/#/lessons/system-queues) hands the copying to workers.

That has a cost of its own. For a moment, the post is in some feeds and not in others. And the feeds are derived data, a second copy of what the posts and the follows already say. When someone unfollows or deletes a post, the copies have to follow. Keep only the post's id in a feed, and look the posts up when it's opened. A deleted post is then simply not found.

## The account that everyone follows

The average hides the problem. Most people have 200 followers, and one television presenter has 3 million. On write, a single post of theirs is 3 million copies. The queue fills up, and everybody else's posts wait behind them.

So treat the few very large accounts differently. Don't copy their posts. When someone opens their feed, take the prepared feed and add the newest posts of the large accounts they follow. This is a hybrid of the two.

```ts
const followers = { Ana: 200, Raj: 350, presenter: 3_000_000 };
const largestToCopy = 10_000;

const copies = (counts: number[]) => counts.reduce((sum, count) => sum + count, 0);
const everyone = Object.values(followers);
const small = everyone.filter((count) => count <= largestToCopy);

console.log('one post each, all copied:', copies(everyone));
console.log('one post each, hybrid:    ', copies(small));
console.log('extra lookups if you follow all three:', everyone.length - small.length);
```

```output
one post each, all copied: 3000550
one post each, hybrid:     550
extra lookups if you follow all three: 1
```

You now have two ways for a post to reach a feed, and both have to be tested, watched and explained to the next developer. That's worth it when a few accounts are thousands of times larger than the rest. If the largest has 5,000 followers, it isn't.

## Scrolling back

A feed is opened a page at a time, and new posts arrive in between. If the app asks for "page 2", the posts have moved by then.

```ts
let feed = [6, 5, 4, 3, 2, 1]; // post ids, newest first
const size = 3;

const page = (number: number) => feed.slice((number - 1) * size, number * size);
const after = (lastSeen: number) => feed.filter((id) => id < lastSeen).slice(0, size);

console.log('first page:', page(1));
feed = [8, 7, ...feed]; // two new posts arrive while you read
console.log('page 2:    ', page(2));
console.log('after 4:   ', after(4));
```

```output
first page: [ 6, 5, 4 ]
page 2:     [ 5, 4, 3 ]
after 4:    [ 3, 2, 1 ]
```

By page number, you see 5 and 4 again. **Cursor pagination** asks for what comes after the last post you saw, so new posts at the top don't matter. This works because newer posts have higher ids. If you sort by time, send the time and the id, because two posts can have the same time. You give up jumping to page 7, which nobody does in a feed.

## What to weigh up

- **Do you need it yet?** While people follow a few dozen others, one query with a good index is enough. Fan-out on write adds a queue, workers and a second copy of the data.
- **Who hasn't been here for a year?** Copying posts into feeds that nobody opens is wasted work. Skip the inactive ones, and collect their feed on read when they come back.
- **How long is a feed?** Few people scroll past a few hundred posts. Keep that many ids for each person, and collect older ones from the posts.
- **What about the author?** They look at their feed right after posting, and the workers may not have got to it. Add their own newest posts when the feed is opened. It's the same promise as [read-your-writes](/#/lessons/system-replicas) with replicas.
- **What do you watch?** The time between posting and arriving in the last follower's feed. When it grows, the workers are falling behind.

**Try it:** in the second example, how many posts a day would it take before fan-out on read is the cheaper one? Does your answer sound like a site you know?

## Explain it

Answer out loud before you open the points: **when would you fan out on write, and when on read?**

<details>
<summary>What a good answer covers</summary>

- On write copies each post to every follower's feed. Reading is one lookup, and posting costs as much as there are followers.
- On read saves the post once. Posting is cheap, and reading costs as much as there are people you follow.
- Most products read far more than they write, which favors on write.
- Accounts with very many followers break it, so their posts are merged in on read. That's the hybrid.
- On write is eventually consistent: a post takes a moment to arrive everywhere.

</details>
