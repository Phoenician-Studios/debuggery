> **Microservices** are an architectural style in which an application consists of small services that communicate over a network. Each service owns its data and can be deployed independently of the others.

A company that rents musical instruments to schools has grown to eight teams. They all work on one application, and it's released every second Tuesday. When the billing team finds a bug on Monday, the workshop's new planning page has to wait as well, although it has nothing to do with invoices.

If the workshop had a service of its own, its team could release the page on any day without asking anybody. That independence is what microservices are for. The definition doesn't mention a number of lines, and neither the programming language nor the tools make something a microservice.

In return, function calls turn into requests over a network, which can fail in ways that a function call can't. The rest of this lesson is about those failures, and about what makes services independent in the first place.

## A call that fails halfway

When a school returns a damaged instrument, the rental has to end and a repair has to be booked. In [a monolith](/lessons/monoliths), one transaction covers both. Here the rentals and the workshop are two services with a database each, and the workshop's service is down:

```ts
const rentals = new Set(['cello', 'flute']); // the database of the rentals service
const repairs: string[] = []; // the database of the workshop service

async function bookRepair(instrument: string): Promise<void> {
  throw new Error(`No response from the workshop about the ${instrument}`);
}

async function takeBack(instrument: string): Promise<void> {
  rentals.delete(instrument);
  await bookRepair(instrument);
}

try {
  await takeBack('cello');
} catch (error) {
  console.log((error as Error).message);
}
console.log('Still rented:', [...rentals]);
console.log('Repairs:', repairs);
```

```output
No response from the workshop about the cello
Still rented: [ 'flute' ]
Repairs: []
```

The rental has ended, and nobody will repair the cello. No transaction covers both databases, so nothing undid the first step. You can't even be sure that the repair wasn't booked, because the response may be what got lost.

There are well-known solutions for each of these problems, but all of them are code that a function call didn't need. A [timeout](/lessons/system-retries) limits how long you wait. An [idempotent](/lessons/system-idempotency) endpoint lets you send the request again. An [outbox or a saga](/lessons/system-two-systems) keeps the two databases in agreement.

## Two kinds of coupling

Services aren't loosely coupled just because there's a network between them. Two questions show how independent they really are.

**Does one need the other to be running?** This is called **runtime coupling**. If the rentals service calls the workshop and the billing service while a school waits, all three have to be up. The more services a request needs, the more often it fails, even if each of them is rarely down. [Probability](/lessons/math-probability) shows how quickly that adds up.

If the school doesn't need the result at once, a **message broker** loosens this coupling. That's a program between the services that runs [message queues](/lessons/system-queues), and it can deliver a copy of the same message to several services:

```walkthrough
damaged-cello
```

The cost is a delay. Until the workshop has processed its copy, the two services disagree, because the rental has ended and no repair is booked yet. They agree again later, which is called [eventual consistency](/lessons/system-consistency). The rentals service could also stop after it has saved the return and before it has sent the message, which is the case that an outbox is for.

**Do they have to change together?** This is called **design-time coupling**. Suppose the workshop wants to know how old an instrument is. If that takes a change in three services, which have to be released in the right order, no team can release anything alone. The network has only made this harder, because inside one application it would have been a single commit.

## The distributed monolith

Services that can only be released together are often called a **distributed monolith**. They have the network calls and the separate databases, and still no independence. These are the usual signs:

| What you see                                                            | Why it happens                                                    |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Most new features change several services                               | Code that changes together is in different services               |
| Two services read and write the same tables                             | Each depends on how the other one stores its data                 |
| One request goes through a long chain of services                       | Every service in the chain has to be up                           |
| There's a service for the pages, one for the rules and one for the data | They were divided by technology, so every feature needs all three |

The usual cause is a boundary in the wrong place. Services that keep changing together can be merged again. That takes work, because their databases have to be merged too, but no independence is lost, since they never had any.

## Where to divide

Divide by what the business does. Rentals, billing and the workshop each have their own rules, their own words and usually their own people, and most requests for a change only concern one of them. Before you decide, look at what has changed together so far, as [Coupling and cohesion](/lessons/coupling) shows with the version history.

A service should be small enough for one team to look after, and large enough that most changes stay inside it. If you have to choose, start with fewer and larger services. Dividing a large one later is usually easier than joining three that turned out to belong together.

Each service is the only one that reads and writes its database. That makes some things harder. A page with all the schools that have an unpaid invoice and a rented instrument used to be one join. Now it takes a call to two services, or a copy of the data that's sometimes a few seconds old.

## Trade-offs

- **Whether you have the problem.** Microservices mostly solve a problem that large organizations have, which is that many teams wait for each other. A single team with eight services pays nearly all the costs and gets little of the independence.
- **What modules would already give you.** A [modular monolith](/lessons/monoliths) has the same boundaries without the network. If that's enough, it's the cheaper choice.
- **What has to be there first.** You need automated deployments for every service, logs from all of them in one place, and an id that follows a request from service to service. Without those, finding a bug takes longer than the independent releases save.
- **Whether you have to divide everything.** You can move out only the part that's different, such as one that needs far more computing power, and leave the rest as it is.
- **How sure you are of the boundaries.** Moving a function from one service to another changes two APIs and maybe two databases.

**Try it:** in the example, book the repair before you end the rental, and run it again. This time the two databases agree. What would they contain if the workshop had booked the repair, and only its response got lost?

## Explain it

Answer out loud before you open the points: **your team wants to divide its application into microservices. What would you ask first?**

<details>
<summary>What a good answer covers</summary>

- Which problem should it solve? Good reasons are teams that wait for each other's releases, or a part that has very different needs.
- Would modules inside one application solve it as well, without the network?
- Which parts change together? If they end up in different services, the result is a distributed monolith.
- Does each service own its data, and what replaces the transactions and joins between them?
- What happens to a request when another service is down? That takes timeouts, retries, idempotency and sometimes a message broker.
- Can you deploy, monitor and debug many services today?

</details>
