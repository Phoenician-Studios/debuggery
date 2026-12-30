> **Real-time updates** are changes that a server sends to a client as they happen, so that nobody has to reload the page.

An auction site shows the highest bid for each painting. In the last minute, somebody bids $900 while your page still says $700. You offer $750, and lose the painting to a bid that you never saw.

The reason is how HTTP works: the client sends a request, and the server responds. The server knows about the new bid, and it has no way to tell you until you ask. There are several ways around that. Opening a connection is the easy part of all of them. Much of the work is in what happens when the connection breaks, and when there's more than one server.

## Asking again and again

The simplest way is to ask every few seconds, which is called **polling**. Suppose that 100,000 people watch the same painting, and four new bids arrive in a minute:

```ts
const watching = 100_000;
const bidsPerMinute = 4;

for (const interval of [1, 5, 30]) {
  const requests = Math.round(watching / interval);
  const useful = Math.min(1, (bidsPerMinute * interval) / 60);
  console.log(`Ask every ${interval} s`);
  console.log(`  Requests per second: ${requests.toLocaleString('en-US')}`);
  console.log(`  Responses with a new bid: at most ${Math.round(useful * 100)}%`);
  console.log(`  Average delay: ${interval / 2} s`);
}
```

```output
Ask every 1 s
  Requests per second: 100,000
  Responses with a new bid: at most 7%
  Average delay: 0.5 s
Ask every 5 s
  Requests per second: 20,000
  Responses with a new bid: at most 33%
  Average delay: 2.5 s
Ask every 30 s
  Requests per second: 3,333
  Responses with a new bid: at most 100%
  Average delay: 15 s
```

If you ask often, most requests bring nothing new. If you ask rarely, the page is late. For a parcel that moves twice a day, asking every few minutes is fine, and the server needs nothing special for it. For the last minute of an auction, none of these is good enough.

## Three ways for the server to send first

All of them keep a request or a connection open, so that the server can use it when something happens:

- **Long polling.** The client sends a request, and the server doesn't respond until there's news or about 30 seconds have passed. Then the client asks again right away. It's ordinary HTTP and works everywhere. Every message costs a whole request, though, and news that arrives between two requests has to wait for the next one.
- **Server-sent events** (SSE). The client sends one request, and the server keeps adding messages to a response that doesn't end. Messages only go from the server to the client. The browser's `EventSource` reconnects by itself after a break. If the messages have ids, it also tells the server which one it received last.
- **WebSocket.** The connection starts as an HTTP request and then switches to a protocol of its own, in which both sides can send at any time. Choose it when the client sends a lot too, as in a chat, a game or a shared document. Reconnecting, and finding out what you missed, is up to you.

In the auction, people can place their bids with ordinary requests, and only the highest bid has to come back. SSE is enough for that. With WebSockets, you'd have to write what SSE already does, such as reconnecting.

## When the connection breaks

Phones switch from Wi-Fi to mobile data, laptops go to sleep, and every release restarts the servers. A message that's sent in that moment is lost, and the page shows no error.

So the connection can't be the only place where a message exists. Store the messages, number them, and let a client that comes back say which one it received last. Here, a phone loses its connection during two bids:

```ts
interface Message {
  id: number;
  bid: number;
}

const stored: Message[] = [];
const shown: number[] = [];
let isConnected = true;
let lastId = 0;

function receive({ id, bid }: Message) {
  if (id <= lastId) return; // it's here already
  lastId = id;
  shown.push(bid);
}

function placeBid(bid: number) {
  const message = { id: stored.length + 1, bid };
  stored.push(message);
  if (isConnected) receive(message);
}

placeBid(700);
isConnected = false;
placeBid(800);
placeBid(900);
isConnected = true;

const missed = stored.filter(({ id }) => id > lastId);
console.log('Shown after reconnecting:', shown);

missed.forEach(receive);
console.log('Shown after asking for what it missed:', shown);
```

```output
Shown after reconnecting: [ 700 ]
Shown after asking for what it missed: [ 700, 800, 900 ]
```

With SSE, the browser sends the number in the `Last-Event-ID` header when it reconnects. With WebSockets, you send it yourself in the first message. If only the latest value matters, as with the highest bid, you can leave out the history and send the current value to everyone who connects.

A connection can also break without either side noticing. So both sides send a small message every 30 seconds or so, which is called a **heartbeat**, and close the connection when none arrives. That also keeps proxies from closing a quiet connection, which many of them do after a minute.

## When there are several servers

Each connection is open to one server. With two servers, a bid can arrive at one that has no connection to you:

```ts
interface Server {
  name: string;
  connected: string[];
}

const servers: [Server, Server] = [
  { name: 'Server 1', connected: ['Ana', 'Raj'] },
  { name: 'Server 2', connected: ['Mia'] },
];

const notify = ({ name, connected }: Server) =>
  console.log(`  ${name} tells ${connected.join(' and ')}`);

console.log('Server 1 gets the bid and tells its own clients:');
notify(servers[0]);

console.log('Server 1 publishes the bid to all servers:');
servers.forEach(notify);
```

```output
Server 1 gets the bid and tells its own clients:
  Server 1 tells Ana and Raj
Server 1 publishes the bid to all servers:
  Server 1 tells Ana and Raj
  Server 2 tells Mia
```

In the first case, Mia never hears about the bid. This pattern, in which a sender publishes a message and everyone who has subscribed receives it, is called **publish/subscribe**, or pub/sub. Redis offers it, and so do many message brokers.

When a message is for one person, you can also keep a table that says which server they're connected to, and send the message only there. That saves work when there are many servers. The table is wrong for a moment whenever somebody reconnects, so the client still needs a way to ask for what it missed.

## Trade-offs

- **How late a change may be.** If a minute is fine, use polling. It's the easiest to build, to cache and to debug.
- **Who sends.** If the client only listens, use SSE. If it sends all the time, use WebSockets.
- **How many connections stay open.** One server can hold tens of thousands of quiet ones, and each of them takes memory. Let the load balancer choose the server with the fewest open connections, because with round robin a server that has just restarted stays almost empty.
- **What a release does.** Everybody on that server loses the connection at the same moment, and reconnects at the same moment. Restart a few servers at a time, and let the clients wait for a random time first, as with [retries](/lessons/system-retries).
- **Who may listen.** Check who's asking when the connection opens. For WebSockets, check the `Origin` header as well. Another site can open a connection to your server, and the browser may send your visitor's cookies along, which is called **cross-site WebSocket hijacking**. `EventSource` can't send an `Authorization` header, so SSE often relies on a cookie.
- **How many tabs people open.** Over HTTP/1.1, a browser opens at most six connections to a site, for all tabs together. With SSE, the seventh tab waits until another one closes. Over HTTP/2, all tabs share one connection, which can carry far more streams. The server sets the limit, and the standard recommends at least 100.

**Try it:** in the second example, remove the first line of `receive`, and call `missed.forEach(receive)` twice. What does the page show now?

## Explain it

Answer out loud before you open the points: **a page has to show changes as they happen. How do you get them there?**

<details>
<summary>What a good answer covers</summary>

- Start with how late a change may be, and who sends. Polling is enough when a delay is acceptable.
- SSE goes one way over ordinary HTTP, and the browser reconnects by itself.
- WebSockets go both ways, and reconnecting and catching up are your job.
- Long polling works everywhere, at the cost of a request for each message.
- Messages are stored and numbered, so a client that comes back asks for what it missed.
- With several servers, pub/sub brings the message to the one that holds the connection.

</details>
