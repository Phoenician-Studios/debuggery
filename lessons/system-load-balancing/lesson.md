> A **load balancer** is a server that spreads incoming requests over several other servers, so that no single one has to handle them all.

A forum has grown, so it gets a second server, with a load balancer in front that sends each request to one of the two. That evening people complain that they keep getting signed out. They reload and they're back in. They reload again and they're out.

The forum remembers who's signed in, and it remembers it in the server's memory.

```ts
const servers = [new Set<string>(), new Set<string>()];
let requests = 0;

function nextServer() {
  const server = servers[requests % servers.length];
  requests += 1;
  if (!server) throw new Error('there are no servers');
  return server;
}

nextServer().add('Ines'); // signs in
for (let reload = 1; reload <= 4; reload += 1) {
  const known = nextServer().has('Ines');
  console.log(`reload ${reload}:`, known ? 'hello Ines' : 'please sign in');
}
```

```output
reload 1: please sign in
reload 2: hello Ines
reload 3: please sign in
reload 4: hello Ines
```

One server knows Ines and the other has never met her. Nothing was wrong with this code while there was only one server.

You could ask the load balancer to send each person to the same server every time, which is called a sticky session. It's a quick fix, and it fails when that server restarts and everyone on it is signed out. The lasting fix is to keep nothing in a server that the next request needs. Put the sessions in a database or a shared cache, or in a signed cookie that the browser brings along. Then any server can answer anyone, and you can add, restart or lose one without people noticing. Servers like that are called stateless. They're what makes **horizontal scaling** work, which is adding more servers. The other way to grow is **vertical scaling**, moving to one bigger server.

Sessions are the famous case. Files saved to the server's own disk go wrong the same way, so keep them in storage that every server can reach. The same goes for a job that runs every night at 2:00, because now it runs twice. Let one place decide who runs it, such as a lock in the database.

## Taking turns isn't always fair

Handing requests out in turn is called round robin. It works well while all the servers are equally fast. Here the third one has a problem and takes ten times as long.

```ts
const secondsEach = [5, 5, 50];

function share(pick: (busy: number[], request: number) => number) {
  const finishTimes: number[][] = secondsEach.map(() => []);
  const sent = secondsEach.map(() => 0);
  let total = 0;
  for (let now = 0; now < 300; now += 1) {
    const busy = finishTimes.map((times) => times.filter((time) => time > now).length);
    const server = pick(busy, now);
    const seconds = secondsEach[server] ?? 0;
    finishTimes[server]?.push(now + seconds);
    sent[server] = (sent[server] ?? 0) + 1;
    total += seconds;
  }
  return `${sent.join(', ')} requests, ${total / 300} seconds on average`;
}

console.log(
  'in turn:',
  share((_busy, request) => request % secondsEach.length),
);
console.log(
  'least busy:',
  share((busy) => busy.indexOf(Math.min(...busy))),
);
```

```output
in turn: 100, 100, 100 requests, 20 seconds on average
least busy: 168, 120, 12 requests, 6.8 seconds on average
```

Taking turns gives the slow server a third of the visitors, however slow it gets. Counting what each server still has to finish sends the work around it, with no need to know why it's slow.

Least busy has a trap of its own. A server that's broken in a way that makes it fail instantly always looks free, so it gets more visitors than any other. That's why the load balancer also has to look at whether answers are any good.

## Is this server all right?

The load balancer asks each server every few seconds, at an address made for it, and stops sending work to one that fails. What should that address check? It's tempting to include the database.

```ts
const servers = ['one', 'two', 'three'];
const databaseAnswers = false; // a hiccup of a few seconds

function inUse(checksDatabase: boolean) {
  return servers.filter(() => !checksDatabase || databaseAnswers);
}

console.log('checks itself:', inUse(false));
console.log('checks the database too:', inUse(true));
```

```output
checks itself: [ 'one', 'two', 'three' ]
checks the database too: []
```

All three servers share that database. When it stumbles, they all fail the check together, and the load balancer has nobody left to send to. Now even the pages that could have been shown from a cache are gone. Check what's wrong with this server alone. A problem they all share needs an alert, and taking servers away won't fix it.

## What to weigh up

- **How many can you lose?** With three servers at 80%, losing one leaves two that would need to run at 120%. Leave enough room for one to go. [Queueing: why busy servers slow down](/#/lessons/math-queues) shows why you want even more room than that.
- **Let a server finish.** Before a restart, stop sending it new requests and wait for the ones it has. Otherwise every release drops a few.
- **Start gently.** A server that has just started has cold caches. Give it a small share at first.
- **Who balances the load balancer?** If there's only one, everything stops when it fails. A part like that is called a **single point of failure**. The ones you rent usually come as several. If you run your own, run two.
- **Do you need this yet?** One bigger server is simpler than three, and it goes further than most people expect. But there's a biggest one you can buy, and it's still a single point of failure. The best early reason for a second is that the first one can restart.

**Try it:** in the second example, make the third server fail instantly by giving it 0 seconds. Where do most of the visitors end up now?

## Explain it

Answer out loud before you open the points: **what has to change in an application before it can run on two servers?**

<details>
<summary>What a good answer covers</summary>

- Nothing that the next request needs may be kept in one server. Such servers are called stateless.
- Move sessions to a database, a shared cache or a signed cookie.
- Files on the server's own disk have the same problem, so keep them in shared storage.
- Scheduled jobs would run twice, so make sure that only one server runs them.
- Sticky sessions are a quick fix. People still lose their session when their server restarts.

</details>
