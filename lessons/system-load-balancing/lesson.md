> A **load balancer** is a server that distributes incoming requests across several other servers, so that no single one has to handle them all.

You need one as soon as an application runs on more than one server, which is a common way to handle growth and to survive the failure of a machine. Setting up the load balancer is the easy part. The application behind it often relies on being alone without anybody having noticed, and those assumptions break on the day that the second server arrives.

## Two servers, two memories

A forum has grown, so it gets a second server and a load balancer that sends the requests to the two in turn. That evening, people complain that they keep getting signed out. They reload the page and they're signed in again. They reload once more and they're out.

The forum keeps the list of signed-in people in the server's memory. The example shows what happens with that, and then with a list that both servers share:

```ts
function reloadFourTimes(sessionsOn: Set<string>[]): string {
  let requests = 0;
  const nextServer = () => {
    const sessions = sessionsOn[requests % sessionsOn.length];
    requests += 1;
    if (!sessions) throw new Error('There are no servers');
    return sessions;
  };

  nextServer().add('Ines'); // signs in
  const pages: string[] = [];
  for (let reload = 1; reload <= 4; reload += 1) {
    pages.push(nextServer().has('Ines') ? 'signed in' : 'signed out');
  }
  return pages.join(', ');
}

const shared = new Set<string>();
console.log('Sessions in memory:', reloadFourTimes([new Set(), new Set()]));
console.log('Sessions in a shared store:', reloadFourTimes([shared, shared]));
```

```output
Sessions in memory: signed out, signed in, signed out, signed in
Sessions in a shared store: signed in, signed in, signed in, signed in
```

In the first case, one server knows Ines and the other has never heard of her. The code was fine for as long as there was one server.

The lasting fix is to keep nothing in a server that the next request needs. Put the sessions in a database or a shared cache, or in a signed cookie that the browser sends along. Servers like that are called **stateless**. Any of them can handle any request, so you can add, restart or lose one without anybody noticing.

Many load balancers can also send each person to the same server every time, which is called a **sticky session**. That's a quick fix. When the server restarts, everyone on it is signed out.

Two more things break in the same way:

- **Files on the server's own disk.** Only one server has them, so keep them in storage that every server can reach.
- **Scheduled jobs.** A job that runs at 2:00 every night now runs twice. Let a lock in the database decide which server runs it.

Stateless servers make **horizontal scaling** possible, which means adding more servers. The alternative is **vertical scaling**, which means moving to a larger one.

## Choosing a server

Sending requests to the servers in turn is called **round robin**. It works well while all servers are equally fast. Here, the third one has a problem and takes ten times as long as the others. A request arrives every second, and the example compares round robin with sending each request to the server that has the fewest unfinished ones:

```ts
const secondsEach = [5, 5, 50];

function simulate(choose: (unfinished: number[], request: number) => number): string {
  const finishTimes: number[][] = secondsEach.map(() => []);
  const sent = secondsEach.map(() => 0);
  let total = 0;
  for (let now = 0; now < 300; now += 1) {
    const unfinished = finishTimes.map((times) => times.filter((time) => time > now).length);
    const server = choose(unfinished, now);
    const seconds = secondsEach[server] ?? 0;
    finishTimes[server]?.push(now + seconds);
    sent[server] = (sent[server] ?? 0) + 1;
    total += seconds;
  }
  return `${sent.join(', ')} requests, ${total / 300} s on average`;
}

const roundRobin = (_unfinished: number[], request: number) => request % secondsEach.length;
const fewestUnfinished = (unfinished: number[]) => unfinished.indexOf(Math.min(...unfinished));

console.log('Round robin:', simulate(roundRobin));
console.log('Fewest unfinished:', simulate(fewestUnfinished));
```

```output
Round robin: 100, 100, 100 requests, 20 s on average
Fewest unfinished: 168, 120, 12 requests, 6.8 s on average
```

Round robin gives a third of the visitors to the slow server, however slow it gets. The second method, which is called **least connections**, sends most of the work around it without knowing why it's slow.

It has a weakness of its own. A server that fails every request immediately never has any unfinished ones, so it looks free and gets more requests than all the others. That's why the load balancer also has to know whether a server works.

## Health checks

Every few seconds, the load balancer sends a request to a special URL on each server, such as `/health`, and stops using a server that fails this **health check**. What should the server look at before it says that it's fine? It's tempting to include the database:

```ts
const servers = ['one', 'two', 'three'];
const databaseResponds = false; // it's down for a few seconds

function inUse(checksDatabase: boolean): string[] {
  return servers.filter(() => !checksDatabase || databaseResponds);
}

console.log('The check covers the server only:', inUse(false));
console.log('It covers the database too:', inUse(true));
```

```output
The check covers the server only: [ 'one', 'two', 'three' ]
It covers the database too: []
```

All three servers use that database. When it stops responding for a moment, they all fail the check together, and the load balancer has no server left. Even the pages that need no database are gone. So check only what's wrong with this one server. A problem that they all share needs an alert, because taking servers out of use doesn't fix it.

## Trade-offs

- **How many servers you can lose.** If three servers are 80% busy and one fails, the other two would have to be 120% busy. Leave enough room for that. [Queueing](/lessons/math-queues) shows why you need even more, because waiting times grow long before a server is full.
- **How you stop a server.** Before a restart, stop sending it new requests and let it finish the ones it has. Otherwise every release interrupts a few. [Rolling deployments](/lessons/system-rolling-deployments) goes through it step by step.
- **How you start one.** A server that has just started has empty caches, so give it a small share of the requests at first.
- **What happens when the load balancer fails.** If there's only one, the whole site goes down with it. A part like that is called a **single point of failure**. Load balancers that you rent from a cloud provider often run on several machines already. If you run your own, run two.
- **Whether you need it yet.** One larger server is simpler than three, and it can handle more than many people expect. It can't restart without the site being down, though, and that's often the first good reason for a second one.

**Try it:** in the second example, let the third server fail immediately by giving it 0 seconds. Where do most of the requests go now?

## Explain it

Answer out loud before you open the points: **what has to change in an application before it can run on two servers?**

<details>
<summary>What a good answer covers</summary>

- A server may not keep anything that the next request needs. Servers like that are called stateless.
- Move sessions to a database, a shared cache or a signed cookie.
- Files on the server's own disk have the same problem, so keep them in shared storage.
- Scheduled jobs would run twice, so make sure that only one server runs them.
- Sticky sessions are a quick fix. People still lose their session when their server restarts.

</details>
