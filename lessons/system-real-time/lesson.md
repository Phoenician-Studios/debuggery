> **Real-time updates** are changes that a server passes on to a client as they happen, so that nobody has to reload the page.

An auction house shows the highest bid for each painting. In the last minute, someone bids 900 while your page still says 700. You offer 750 and lose the painting to a bid you never saw.

In HTTP the client asks and the server answers. The server knows about the new bid, and it has no way to tell you until you ask. The simplest way around that is to ask again and again, which is called **polling**.

```ts
const watching = 100_000;
const bidsAMinute = 4; // on the painting they all watch

for (const everySeconds of [1, 5, 30]) {
  const requests = Math.round(watching / everySeconds);
  const useful = Math.min(1, (bidsAMinute * everySeconds) / 60);
  console.log(
    `every ${everySeconds} s: ${requests.toLocaleString('en-US')} requests a second,`,
    `at most ${Math.round(useful * 100)}% find something new, ${everySeconds / 2} s late on average`,
  );
}
```

```output
every 1 s: 100,000 requests a second, at most 7% find something new, 0.5 s late on average
every 5 s: 20,000 requests a second, at most 33% find something new, 2.5 s late on average
every 30 s: 3,333 requests a second, at most 100% find something new, 15 s late on average
```

You choose between late and wasteful. For a parcel that moves twice a day, asking every few minutes is fine, and it needs nothing new on the server. For the last minute of an auction, none of these is good.

## Let the server speak first

There are three common ways. All of them keep a request or a connection open, so that the server can use it when something happens.

- **Long polling.** The client asks, and the server doesn't answer until there's news or about 30 seconds have passed. Then the client asks again right away. It's plain HTTP and works everywhere, but every message costs a whole request, and news that comes between two requests has to wait for the next one.
- **Server-sent events** (SSE). The client asks once, and the server keeps adding messages to one answer that never ends. It goes one way, from the server to the client. The browser's `EventSource` connects again by itself after a break, and tells the server which message it saw last, if the messages have ids.
- **WebSocket.** The connection starts as an HTTP request and then changes to a protocol of its own, in which both sides can send at any time. It's the one to choose when the client talks a lot too, as in a chat, a game or a shared document. Connecting again, and finding out what you missed, is up to you.

For the auction, bids can go up as ordinary requests, and only the highest bid has to come down. SSE is enough. With WebSockets, you'd have to write by hand what it already does, such as connecting again.

## A connection ends

Phones change from Wi-Fi to mobile data, laptops sleep, and every release restarts the servers. A message sent in that moment goes nowhere, and no error appears on the page.

So don't treat the open connection as the place where messages are kept. Store them, number them, and let a client that comes back say which one it saw last.

```ts
const stored: { id: number; bid: number }[] = [];
let isConnected = true;
const seen: number[] = [];
let lastId = 0;

function receive({ id, bid }: { id: number; bid: number }) {
  if (id <= lastId) return; // a copy
  lastId = id;
  seen.push(bid);
}

function placeBid(bid: number) {
  const message = { id: stored.length + 1, bid };
  stored.push(message);
  if (isConnected) receive(message);
}

placeBid(700);
isConnected = false; // the train enters a tunnel
placeBid(800);
placeBid(900);
isConnected = true;
placeBid(950);
console.log('only what was sent live:', seen);

// The same again, but coming back starts with a question.
seen.length = 0;
lastId = 1;
for (const message of stored.filter(({ id }) => id > lastId)) receive(message);
console.log('after asking for what came after 1:', seen);
```

```output
only what was sent live: [ 700, 950 ]
after asking for what came after 1: [ 800, 900, 950 ]
```

With SSE the browser sends that number in the `Last-Event-ID` header. With WebSockets you send it yourself, in the first message. If only the latest value matters, as with a highest bid, you can skip the history and send the current value to everyone who connects.

A connection can also die without either side noticing. That's why both send a small message every 30 seconds or so, called a **heartbeat**, and close the connection when none arrives. It also stops proxies from closing a quiet connection, which many do after a minute.

## The connection is on one server

With one server, a list of connections in its memory is enough. With two, the bid can arrive at the one that doesn't know you.

```ts
type Server = { name: string; connected: string[] };
const servers: [Server, Server] = [
  { name: 'server 1', connected: ['Ana', 'Raj'] },
  { name: 'server 2', connected: ['Mia'] },
];

const tellMine = ({ name, connected }: Server, bid: number) =>
  console.log(`${name} tells ${connected.join(' and ')}: ${bid}`);

console.log('The bid reaches server 1, which tells its own:');
tellMine(servers[0], 900);

console.log('Server 1 publishes it, and every server hears it:');
for (const subscriber of servers) tellMine(subscriber, 900);
```

```output
The bid reaches server 1, which tells its own:
server 1 tells Ana and Raj: 900
Server 1 publishes it, and every server hears it:
server 1 tells Ana and Raj: 900
server 2 tells Mia: 900
```

The part in the middle that every server listens to is **publish/subscribe**, or pub/sub. Redis has it, and so do most message brokers. When a message is for one person, you can also keep a table of who is connected to which server, and send it only there. That saves work when there are many servers, but the table is wrong for a moment whenever someone reconnects.

## What to weigh up

- **How late can it be?** If a minute is fine, poll. It's the easiest to build, to cache and to debug.
- **Does the client talk back?** If it only listens, use SSE. If it sends all the time, use WebSockets.
- **How many connections stay open?** A server can hold tens of thousands of quiet ones, but each takes memory, and the load balancer has to be told not to cut them off. Spread them by the number of open connections, and not in turn.
- **What happens at a release?** Everybody on that server is cut off at once and connects again at once. Restart a few servers at a time, and let clients wait a random moment first, as with [retries](/#/lessons/system-retries).
- **Who may listen?** Check who's asking when the connection opens. For WebSockets, also check the `Origin` header, because other sites can open one too, and the browser may send your visitor's cookies along. That attack is called cross-site WebSocket hijacking. `EventSource` can't add an `Authorization` header, so SSE usually relies on a cookie.
- **How many tabs?** Over HTTP/1.1 a browser opens only six connections to one site, counting all its tabs. With SSE, a seventh tab waits until one of the others closes. HTTP/2 doesn't have that limit.

**Try it:** in the second example, let `receive` ignore the numbers and send the stored messages twice. What does the page show now?

## Explain it

Answer out loud before you open the points: **a page has to show changes as they happen. How do you get them there?**

<details>
<summary>What a good answer covers</summary>

- Start with how late a change can be and who sends. Polling is fine when late is fine.
- SSE goes one way over ordinary HTTP, and the browser reconnects by itself.
- WebSockets go both ways, and reconnecting and catching up are your job.
- Long polling works where the others don't, at the cost of a request for each message.
- Messages are stored and numbered, so a client that comes back asks for what it missed.
- With several servers, pub/sub brings the message to the one that holds the connection.

</details>
