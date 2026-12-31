> A **rolling deployment** is a deployment strategy that replaces the running copies of an application with a new version, a few at a time, while the others keep handling requests.

Kubernetes releases a new version this way by default, and the aim is that nobody notices. The platform does its part by never stopping too many copies at once. But it can only ask a copy to stop. What happens to the requests that are still open depends on your code, and an application that gets this wrong loses a few of them in every release.

A pharmacy's website runs on three servers, each of them a copy of the application in a [container](/lessons/system-containers). A new version comes out most afternoons, and each time, a few customers get an error page instead of a confirmation. Between releases, everything works.

## When a server is told to stop

To stop a server, the platform sends its process a signal, `SIGTERM`. At the same time, it tells the load balancer to take the server out of use. Neither of the two waits for the other, and it can take seconds until every machine that forwards requests knows about the change. So a server that has been asked to stop still gets new requests.

There are three ways to handle that. In this example, a request arrives every 100 ms and takes 500 ms, and new ones keep coming for two seconds after the signal:

```ts
const keepComingFor = 2000; // ms after the signal
const requestTakes = 500; // ms

function countLost(acceptsFor: number, finishesOpenRequests: boolean): number {
  let lost = 0;
  for (let arrival = -1000; arrival < keepComingFor; arrival += 100) {
    const isAccepted = arrival < acceptsFor;
    const isFinished = finishesOpenRequests || arrival + requestTakes <= acceptsFor;
    if (!isAccepted || !isFinished) lost += 1;
  }
  return lost;
}

console.log('Stops right away:', countLost(0, false));
console.log('Finishes the open requests:', countLost(0, true));
console.log('Waits 3 s, then finishes the open requests:', countLost(3000, true));
```

```output
Stops right away: 24
Finishes the open requests: 20
Waits 3 s, then finishes the open requests: 0
```

The first server interrupts the four requests that are open and refuses the twenty that come after them. The second one finishes the four. That's called a **graceful shutdown**, and it isn't enough here, because the load balancer keeps sending requests to a server that no longer accepts them. The third one goes on as usual until no more requests arrive, and shuts down gracefully after that.

In a real server, that takes three steps:

1. **Go on as usual for a few seconds.** How many depends on your load balancer, so measure it. In Kubernetes, this step doesn't need any code. A `preStop` hook that sleeps for that long delays the signal.
2. **Stop accepting requests, and finish the open ones.** In Node.js, you call `server.close()` when the signal arrives. Spring Boot does it by default.
3. **Close the connections to the database, and end the process.**

All of this has to fit into the **grace period**, which is 30 seconds by default in Kubernetes and includes the `preStop` hook. After that, the platform sends `SIGKILL`, and whatever is still open is lost. If some of the work takes longer, extend the grace period, or put the work in a [message queue](/lessons/system-queues), where another server can start it again.

Test that the signal arrives at all. If a shell starts your program, the shell gets the signal and may not pass it on. And the first process in a container ignores `SIGTERM` unless the program has a handler for it. In both cases, the server goes on as if nothing had happened, until it's killed at the end of the grace period. If every server takes exactly 30 seconds to stop, look for this.

## When a new server is ready

A new server has the opposite problem. Its process is running, but it can't handle a request before it has read its settings and opened its connections. So the platform has to ask it, with a health check like the one in [Load balancing](/lessons/system-load-balancing). Kubernetes calls these checks **probes**, and has a separate one for each question:

| Probe     | Question                | If it fails                |
| --------- | ----------------------- | -------------------------- |
| Startup   | Has the server started? | Its container is restarted |
| Readiness | Can it take requests?   | It gets no new ones        |
| Liveness  | Is it stuck?            | Its container is restarted |

The other two wait until the startup probe has passed. Without one, a program that starts slowly can fail its liveness probe and be restarted again and again.

"Load balancing" shows why a readiness probe shouldn't check the database that all servers share: a problem there takes every server out of use. The Kubernetes documentation does allow it for a service that the application can't work without. It only helps when some of the servers can still reach that service. In a liveness probe, such a check is worse, because all the servers are restarted together. That doesn't repair the database, and it interrupts the requests that would have worked.

The platform can start a new server first, and stop an old one only when the new one is ready. The example does that with a version that works, and then with one that hangs while it starts:

```ts
function release(servers: number, becomesReady: boolean): void {
  for (let replaced = 0; replaced < servers; replaced += 1) {
    console.log(`${servers - replaced} old, ${replaced} new, 1 starting`);
    if (!becomesReady) {
      console.log('Never ready, so the release goes no further');
      return;
    }
  }
  console.log(`0 old, ${servers} new`);
}

console.log('A version that works:');
release(3, true);
console.log('A version that hangs:');
release(3, false);
```

```output
A version that works:
3 old, 0 new, 1 starting
2 old, 1 new, 1 starting
1 old, 2 new, 1 starting
0 old, 3 new
A version that hangs:
3 old, 0 new, 1 starting
Never ready, so the release goes no further
```

Three servers handle requests at every step, even when the new version is broken. Without a readiness probe, Kubernetes counts a server as ready as soon as its process runs, so it would replace all three with servers that don't respond.

In the middle of a release, both versions handle requests. Each of them has to cope with what the other one writes, whether it's in a table, a message or a session. [Schema migrations](/lessons/db-migrations) shows how to change a table in steps that fit both. You need that for going back too, because the old version then finds what the new one has written.

## Other strategies

A probe finds a version that can't start. It doesn't find one that starts and then fails for some of the customers. Two other strategies give you more time to notice that, or a quicker way back:

| Strategy   | Who gets the new version     | How you go back              |
| ---------- | ---------------------------- | ---------------------------- |
| Rolling    | More people with each server | Replace the servers again    |
| Blue-green | Everybody at once            | Switch to the old servers    |
| Canary     | A few percent first          | Send them to the old version |

In a **blue-green deployment**, the new version gets servers of its own beside the old ones. You test it there and then send all requests to it. Going back is quick while the old servers are still running, but until you remove them, you pay for twice as many.

In a **canary release**, a small share of the requests goes to the new version first. If it doesn't cause more errors than the old one, you increase the share. That needs [monitoring](/lessons/system-health) for each version, and enough requests to see a difference.

## The words in Kubernetes

| Word       | What it is                                                          |
| ---------- | ------------------------------------------------------------------- |
| Pod        | One running copy of the application, in one or more containers      |
| Deployment | The version to run and the number of pods                           |
| Service    | One name for all these pods, which sends requests to the ready ones |

When you change the version in a Deployment, Kubernetes replaces its pods step by step.

## Trade-offs

- **Whether you start a server first or stop one first.** Starting one first needs room for one more, and stopping one first leaves the others with more work. In Kubernetes, `maxSurge` says how many extra servers there may be, and `maxUnavailable` how many may be missing. Both are 25% by default.
- **How fast the release goes.** Replacing several servers at a time is faster, but a bad version reaches more people before somebody notices.
- **How long a server may take to stop.** A long grace period saves long requests, but it can make every release slower, and going back as well.
- **What you don't control.** A server that crashes doesn't finish anything. For that, callers still need [retries](/lessons/system-retries).
- **Whether you need it.** If a tool for your own team can be down for ten seconds, stop the old version and then start the new one. That's simpler, and two versions never run at the same time.

**Try it:** in the first example, let requests keep coming for five seconds instead of two. Which of the three servers lose some now, and what would you change?

## Explain it

Answer out loud before you open the points: **how do you release a new version without losing a request?**

<details>
<summary>What a good answer covers</summary>

- Replace the servers a few at a time, and stop an old one only when a new one is ready.
- After `SIGTERM`, a server still gets requests for a few seconds, because the load balancer finds out at the same time. So it goes on as usual for that long, then stops accepting requests and finishes the open ones.
- That has to fit into the grace period, which is 30 seconds by default in Kubernetes. After that, the process is killed.
- The signal has to reach the program. A shell in between may not pass it on.
- Both versions run at the same time, so changes to tables and messages have to fit both.
- A liveness probe restarts a server, so it must not check the database that all of them share.

</details>
