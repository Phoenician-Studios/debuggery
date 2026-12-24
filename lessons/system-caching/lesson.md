> A **cache** is a copy of data kept where it's quicker to reach than the original, so the same answer doesn't have to be fetched or worked out every time.

A recipe site shows its ten most popular recipes on every page. Working out the list takes the database a while, and it hardly changes in an hour. So the site keeps a copy of the answer in memory and hands that out.

The usual way to do that is called **cache-aside**. The site looks in the cache first. If the answer isn't there, it asks the database and stores a copy in the cache for the next reader.

What counts is how often the cache has the answer, which is called its hit rate. The database gets everything else.

```ts
const requestsPerSecond = 5000;
for (const hitRate of [0, 90, 98, 99]) {
  const toDatabase = (requestsPerSecond * (100 - hitRate)) / 100;
  console.log(`${hitRate}% hits: ${toDatabase} a second reach the database`);
}
```

```output
0% hits: 5000 a second reach the database
90% hits: 500 a second reach the database
98% hits: 100 a second reach the database
99% hits: 50 a second reach the database
```

Look at the last two lines. Going from 99% to 98% sounds like nothing, and it doubles the work for the database. After a while the database is only big enough for what the cache lets through. Then a cache that restarts empty can take the whole site down. To see what a better hit rate is worth in time, try [the lesson on expected value](/#/lessons/math-expected-value).

## Every cache is sometimes wrong

A copy doesn't know when the original changes. The simplest answer is to give it an age limit, called a time to live or TTL. Here the clock is a number we move by hand.

```ts
let now = 0;
let price = 12;
let copy: { value: number; expires: number } | undefined;

function cachedPrice() {
  if (!copy || now >= copy.expires) copy = { value: price, expires: now + 60 };
  return copy.value;
}

console.log(`at ${now}s: ${cachedPrice()}`);
now = 10;
price = 15;
now = 59;
console.log(`at ${now}s: ${cachedPrice()}`);
now = 60;
console.log(`at ${now}s: ${cachedPrice()}`);
```

```output
at 0s: 12
at 59s: 12
at 60s: 15
```

For 50 seconds the site showed a price that wasn't true any more. Whether that's fine depends on what it is. A list of popular recipes can be an hour old. Whether someone still has access to an account shouldn't be.

## Deleting the copy when the data changes

You can also delete the copy whenever you save something new, so the next reader fetches it fresh. Save to the database first and delete the copy after that. The other way round, a reader can come in between and put the old value back. Even in the right order there's a small gap. Here a reader and a writer overlap.

```ts
let database = 'old recipe';
const cache = new Map<string, string>();

// A reader finds the cache empty and asks the database.
const whatTheReaderGot = database;

// Before the reader stores it, someone saves a change and clears the cache.
database = 'new recipe';
cache.delete('recipe');

// Now the reader stores what it read.
cache.set('recipe', whatTheReaderGot);

console.log('database:', database);
console.log('cache:', cache.get('recipe'));
```

```output
database: new recipe
cache: old recipe
```

Nobody will clear that copy again until the next change, which could be months away. So keep a TTL even when you delete copies on every save. It limits how long this mistake can last.

## When a popular copy runs out

The moment the list of popular recipes expires, everyone who wants it finds the cache empty, and they all ask the database at once. This is called a **cache stampede**. The fix is to let the first one ask, and have the others wait for the same answer.

```ts
let databaseCalls = 0;
async function slowList() {
  databaseCalls += 1;
  await new Promise((resolve) => setTimeout(resolve, 10));
  return ['soup', 'bread'];
}

const readers = Array.from({ length: 300 }, (_, index) => index);
await Promise.all(readers.map(() => slowList()));
console.log('each on their own:', databaseCalls);

databaseCalls = 0;
let onItsWay: Promise<string[]> | undefined;
function sharedList() {
  onItsWay ??= slowList().finally(() => (onItsWay = undefined));
  return onItsWay;
}
await Promise.all(readers.map(() => sharedList()));
console.log('sharing one request:', databaseCalls);
```

```output
each on their own: 300
sharing one request: 1
```

This works within one server. With twenty servers the database gets twenty requests, which is usually fine.

## What to weigh up

- **Is the query just slow?** An index might fix that, and an index is never out of date. Cache when the work itself is big, or when the same answer is wanted very often.
- **How long may it be wrong, and who will notice?** Ask that before you choose a TTL. The answer often comes from whoever owns the product.
- **In each server, or shared?** Memory in the server is fastest, but every server has its own copy and they can disagree. A shared cache such as Redis agrees with itself, costs a network call, and is one more thing that can be down.
- **What happens when the cache is gone?** Try it on a quiet day. If the database can't take the traffic, the cache isn't an extra any more. You depend on it.
- **Who writes to the cache?** With cache-aside, the first reader after a change waits for the database. With **write-through**, every save goes to the cache and the database together. Readers find the new value at once, and every save has more to do, also for things nobody reads.
- **What's in the key?** If the answer depends on who's asking, that has to be in the key, or one person will see another's data.

**Try it:** in the second example, change the TTL to 5 seconds. How long is the wrong price shown now, and what did you pay for it?

## Explain it

Answer out loud before you open the points: **how do you keep a cache from showing old data?**

<details>
<summary>What a good answer covers</summary>

- You can't completely. So first ask how old the data may be, and who would notice.
- A time to live, or TTL, limits how long a copy can be wrong.
- Deleting the copy when the data changes helps. A reader and a writer at the same moment can still leave an old copy, so keep the TTL too.
- When a popular copy expires, let one request fetch it while the others wait. Otherwise you get a stampede.
- For a balance or a permission, read the original.

</details>
