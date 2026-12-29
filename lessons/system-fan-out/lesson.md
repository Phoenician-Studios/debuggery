> **Fan-out** is the delivery of one event to everyone who should see it. A post in a social network, for example, has to reach the feed of every follower.

A site for birdwatchers shows you what the people you follow have seen, with the newest first. It started with one query that finds the people you follow, gets their posts and sorts them by time. With a thousand members, that was fast. Now some people follow 500 others, and it takes three seconds to open their feed.

Somebody has to collect those posts. You choose when that happens, and it's the central decision in the design of a feed:

- **Fan-out on read**, also called the pull model, saves a post once and collects the feed when somebody opens it.
- **Fan-out on write**, also called the push model, copies the post into the feed of every follower right away. Opening the feed is then a single lookup.

## Both in code

Mia follows Ana and Raj, and Tom follows Ana. The example does both, so that you can compare them:

```ts
interface Post {
  id: number;
  author: string;
  text: string;
}

const follows: Record<string, string[]> = { Mia: ['Ana', 'Raj'], Tom: ['Ana'] };
const postsBy = new Map<string, Post[]>();
const feedOf = new Map<string, Post[]>();

const add = (lists: Map<string, Post[]>, key: string, post: Post) =>
  lists.set(key, [post, ...(lists.get(key) ?? [])]);

function publish(post: Post) {
  add(postsBy, post.author, post);
  // Fan-out on write: a copy for each follower.
  for (const [reader, authors] of Object.entries(follows)) {
    if (authors.includes(post.author)) add(feedOf, reader, post);
  }
}

// Fan-out on read: a lookup for each person they follow, and then a sort.
function collectFeed(reader: string): Post[] {
  const posts = (follows[reader] ?? []).flatMap((author) => postsBy.get(author) ?? []);
  return posts.sort((a, b) => b.id - a.id);
}

publish({ id: 1, author: 'Ana', text: 'A heron by the canal' });
publish({ id: 2, author: 'Raj', text: 'Two owls' });

const texts = (posts: Post[] = []) => posts.map(({ text }) => text);
console.log('Collected on read:', texts(collectFeed('Mia')));
console.log('Copied on write:', texts(feedOf.get('Mia')));
```

```output
Collected on read: [ 'Two owls', 'A heron by the canal' ]
Copied on write: [ 'Two owls', 'A heron by the canal' ]
```

The feed is the same. The work happens at a different time, and a different number of times.

## Which one is cheaper

That depends on how often people post, how often they read, and how many others they follow. These are the numbers for a site with 100,000 posts and 5 million opened feeds a day, where people have 200 followers on average, and so follow 200 others:

```ts
const postsPerDay = 100_000;
const feedsPerDay = 5_000_000;
const followers = 200;

const show = (label: string, value: number) =>
  console.log(`${label}: ${value.toLocaleString('en-US')} per day`);

console.log('Fan-out on read');
show('  Lookups', feedsPerDay * followers);

console.log('Fan-out on write');
show('  Copies', postsPerDay * followers);
show('  Lookups', feedsPerDay);
```

```output
Fan-out on read
  Lookups: 1,000,000,000 per day
Fan-out on write
  Copies: 20,000,000 per day
  Lookups: 5,000,000 per day
```

People open feeds far more often than they post, so fan-out on read needs 40 times as many operations here. Fan-out on write also moves the work to a moment when nobody is waiting. The post is saved, the author gets a response, and a [message queue](/lessons/system-queues) gives the copying to workers.

In return, a post is in some feeds and not yet in others for a moment. And you now have a second copy of the data, which has to change when somebody deletes a post or stops following. It helps to store only the ids of the posts in a feed, and to look the posts up when it's opened. A deleted post is then simply not found.

## Accounts with millions of followers

An average hides the largest account. Here, Ana and Raj have a few hundred followers, and a television presenter has 3 million. Each of them posts once. The example counts the copies, first for all three and then without the accounts that have more than 10,000 followers:

```ts
const followers = { Ana: 200, Raj: 350, presenter: 3_000_000 };
const largestToCopy = 10_000;

const sum = (counts: number[]) => counts.reduce((total, count) => total + count, 0);
const all = Object.values(followers);
const copied = all.filter((count) => count <= largestToCopy);

console.log('Copies if every post is copied:', sum(all).toLocaleString('en-US'));
console.log('Copies without the large accounts:', sum(copied));
console.log('Lookups for a feed that follows all three:', 1 + all.length - copied.length);
```

```output
Copies if every post is copied: 3,000,550
Copies without the large accounts: 550
Lookups for a feed that follows all three: 2
```

With fan-out on write alone, a single post by the presenter fills the queue with 3 million copies, and everybody else's posts wait behind them. So don't copy the posts of very large accounts. When somebody opens their feed, take the prepared one and add the newest posts of the large accounts that they follow. This combination is called a **hybrid**.

A post can now reach a feed in two ways, and you have to test and monitor both. That's worth it when a few accounts are thousands of times larger than the others. If the largest has 5,000 followers, it isn't.

## Scrolling down

People read a feed one page at a time, and new posts arrive while they do. If the app asks for "page 2", everything has moved down in the meantime, and the reader sees some posts twice. Use **cursor-based pagination** instead: the app sends the last post that the reader saw and asks for the ones after it. [API design](/lessons/system-api-design) shows both ways, and what the cursor has to contain.

## Trade-offs

- **Whether you need it yet.** While people follow a few dozen others, one query with a good index is enough. Fan-out on write adds a queue, workers and a second copy of the data.
- **People who don't come back.** Copying posts into feeds that nobody opens is wasted work. Leave out the people who haven't been there for months, and collect their feed on read when they return.
- **How long a feed is.** You don't have to prepare a whole feed. Keep a few hundred ids for each person, and collect older posts on read.
- **What the author sees.** An author who opens the feed right after posting may not find the post there, because the workers haven't finished. Add the author's own newest posts when the feed is opened. It's the same promise as [read-your-writes](/lessons/system-replicas) with replicas.
- **What you monitor.** Measure the time between a post and its arrival in the last follower's feed. When it grows, the workers are falling behind.

**Try it:** in the second example, how many posts a day would it take before fan-out on read needs fewer operations? Is that a site you can imagine?

## Explain it

Answer out loud before you open the points: **when would you fan out on write, and when on read?**

<details>
<summary>What a good answer covers</summary>

- Fan-out on write copies each post to every follower's feed. Reading is one lookup, and each post costs one copy for every follower.
- Fan-out on read saves the post once. Posting is cheap, and reading costs one lookup for every person you follow.
- Many products read far more than they write, which favors fan-out on write.
- Accounts with very many followers break it, so their posts are added on read. That's the hybrid.
- Fan-out on write is eventually consistent: a post takes a moment to arrive everywhere.

</details>
