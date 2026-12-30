> A **cache** is a copy of data in a place that's faster to reach than the original, so that the same result doesn't have to be fetched or calculated every time.

A cache is one of the simplest ways to make a slow page fast. It's also a second copy of your data, and that copy doesn't know when the original changes. Much of the work with a cache is deciding how old a copy may get, and what happens when it's gone.

## How often it helps

A recipe site shows its ten most popular recipes on every page. The database needs a while to calculate that list, and the list hardly changes within an hour. So the site looks in the cache first. If the list isn't there, it asks the database and stores a copy for the next reader. This pattern is called **cache-aside**.

The share of requests that the cache can serve is its **hit rate**, and the database gets all the others. This is what's left for the database at 5,000 requests a second:

```ts
const requestsPerSecond = 5000;

for (const hitRate of [0, 90, 98, 99]) {
  const toDatabase = (requestsPerSecond * (100 - hitRate)) / 100;
  console.log(`Hit rate ${hitRate}%: ${toDatabase} requests per second to the database`);
}
```

```output
Hit rate 0%: 5000 requests per second to the database
Hit rate 90%: 500 requests per second to the database
Hit rate 98%: 100 requests per second to the database
Hit rate 99%: 50 requests per second to the database
```

Look at the last two lines. Going from 99% to 98% sounds harmless, and it doubles the work of the database. [Expected value](/lessons/math-expected-value) shows what a better hit rate saves in time.

There's a risk in it too. As the site grows, the database is only ever as large as it needs to be for what the cache lets through. When the cache restarts empty, all 5,000 requests a second reach a database that has never seen more than 50, and the site goes down.

## Limiting the age of a copy

The simplest way to deal with old copies is to give each one an age limit, called a **time to live** (TTL). Here, somebody corrects a typo in a recipe ten seconds after it was cached, and the TTL is 60 seconds:

```ts
let now = 0; // seconds
let recipe = '250 g of salt';
let copy: { value: string; expires: number } | undefined;

function readRecipe(): string {
  if (!copy || now >= copy.expires) copy = { value: recipe, expires: now + 60 };
  return copy.value;
}

console.log(`Second ${now}: ${readRecipe()}`);

now = 10;
recipe = '25 g of salt';

for (now of [59, 60]) console.log(`Second ${now}: ${readRecipe()}`);
```

```output
Second 0: 250 g of salt
Second 59: 250 g of salt
Second 60: 25 g of salt
```

For 50 seconds, readers saw the wrong amount. How long that's acceptable depends on the data. The list of popular recipes can be an hour old. Whether somebody still has access to an account should never be old, so read that from the original every time.

## Deleting the copy after a change

You can also delete the copy whenever the original changes, so that the next reader gets the new version. This is called **invalidation**. Save to the database first and delete the copy afterward. In the other order, a reader can come in between and store the old value again.

Even the right order has a gap. In this example, a reader and an author are active at the same moment:

```ts
let database = '250 g of salt';
const cache = new Map<string, string>();

// 1. A reader finds nothing in the cache and asks the database.
const readFromDatabase = database;

// 2. The author saves a correction and deletes the copy.
database = '25 g of salt';
cache.delete('recipe');

// 3. The reader stores what the database said in step 1.
cache.set('recipe', readFromDatabase);

console.log('In the database:', database);
console.log('In the cache:', cache.get('recipe'));
```

```output
In the database: 25 g of salt
In the cache: 250 g of salt
```

Nothing deletes that copy before the next change, which could be months away. So keep a TTL even if you delete copies after every change, because it limits how long this mistake can last.

## When a popular copy expires

When the list of popular recipes expires, everybody who needs it finds the cache empty, and all of them ask the database at once. This is called a **cache stampede**. To prevent it, let the first request ask the database, and let the others wait for the same result:

```ts
let databaseCalls = 0;
async function loadList(): Promise<string[]> {
  databaseCalls += 1;
  await new Promise((resolve) => setTimeout(resolve, 10));
  return ['Soup', 'Bread'];
}

const readers = Array.from({ length: 300 }, (_, index) => index);

await Promise.all(readers.map(() => loadList()));
console.log('Database calls, everyone asks:', databaseCalls);

databaseCalls = 0;
let loading: Promise<string[]> | undefined;
function loadListOnce(): Promise<string[]> {
  loading ??= loadList().finally(() => (loading = undefined));
  return loading;
}

await Promise.all(readers.map(() => loadListOnce()));
console.log('Database calls, sharing one:', databaseCalls);
```

```output
Database calls, everyone asks: 300
Database calls, sharing one: 1
```

This works within one server. With twenty servers, the database gets at most twenty calls at once, instead of one for every reader.

## Trade-offs

- **A cache or an index.** If the query is slow because it searches the whole table, an index may solve it, and an index is never out of date. Use a cache when the calculation itself takes long, or when very many people want the same result.
- **How old the data may be.** Ask who would notice, and what it would cost them, before you choose a TTL. The person to ask is often the one who's responsible for the product.
- **In each server, or shared.** Memory in the server is the fastest, but every server has its own copy, and the copies can disagree. A shared cache such as Redis gives everybody the same value. It costs a call over the network, and it's one more part that can fail.
- **Who writes to the cache.** With cache-aside, the first reader after a change waits for the database. With **write-through**, every change goes to the database and to the cache, so that reader finds the new value. Every change then takes longer, including those that nobody reads.
- **What's in the key.** If the result depends on who's asking, the key has to say who that is. Otherwise one person sees the data of another.
- **What happens without it.** Find out before it happens by accident: switch the cache off in a test with realistic traffic. If the database can't handle it, you need a way to fill the cache slowly, or to turn some requests away in the meantime.

**Try it:** in the second example, change the TTL to 5 seconds. For how long do readers see the wrong amount now, and what does that cost the database?

## Explain it

Answer out loud before you open the points: **how do you keep a cache from showing old data?**

<details>
<summary>What a good answer covers</summary>

- You can't completely. So first ask how old the data may be, and who would notice.
- A time to live (TTL) limits how long a copy can be wrong.
- Deleting the copy when the data changes helps. A reader and a writer at the same moment can still leave an old copy, so keep the TTL as well.
- When a popular copy expires, let one request load it while the others wait. Otherwise you get a stampede.
- For something that must never be old, such as a permission, read the original.

</details>
