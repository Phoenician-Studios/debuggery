> A **database** stores an organized collection of data and answers questions about it. A **data model** is how it organizes that data. **Relational** databases keep it in tables of rows. Others, often called **NoSQL**, keep it as key-value pairs, documents, wide rows or graphs.

A vet's clinic wants an app, and the first meeting is about which database to use. Someone says relational databases don't scale. Someone else liked the one at their last job. Nobody has said yet what the app will ask the database.

Start there. Write down the calls the app needs, and how often each one comes:

- When a pet walks in, the vet opens all of its visits.
- Every morning, each vet prints their own visits for the day.
- The front desk books one of the vet's half-hour slots, and no slot may be booked twice.

Here's the same data stored in two ways. In the first, each pet is a document that contains its visits. In the second, visits are rows in a table, with an index for each question.

```ts
const visits = Array.from({ length: 6000 }, (_, i) => ({
  pet: `pet ${i % 2000}`,
  vetAndDay: `vet ${i % 4}, day ${i % 250}`,
}));

type Visit = (typeof visits)[number];

function groupBy(field: keyof Visit) {
  const groups = new Map<string, Visit[]>();
  for (const visit of visits) {
    groups.set(visit[field], [...(groups.get(visit[field]) ?? []), visit]);
  }
  return groups;
}

const documents = groupBy('pet');
console.log('one pet, documents read:', documents.has('pet 7') ? 1 : 0);
console.log('one pet, rows read:', groupBy('pet').get('pet 7')?.length);
console.log("a vet's day, documents read:", documents.size);
console.log("a vet's day, rows read:", groupBy('vetAndDay').get('vet 1, day 5')?.length);
```

```output
one pet, documents read: 1
one pet, rows read: 3
a vet's day, documents read: 2000
a vet's day, rows read: 12
```

The document is perfect for the first question. Everything about the pet arrives in one read. The second question cuts across the documents, so without more work it has to open all of them. The table answers both well enough, and it will probably answer the question somebody asks next month.

Document databases have indexes too, and one on the visits would fix this. The point is the order of things. With tables you can store the facts first and add questions later. With the others you choose the questions first, and a new one can mean storing the data again in another shape.

## Four kinds

- **Relational**, such as PostgreSQL or MySQL. Tables, joins between them, rules the database enforces, and transactions over any rows you like. It suits data with many connections and questions that change. Growing past one server for writes is work.
- **Key-value**, such as Redis or DynamoDB. You hand over a key and get its value back. It's very fast and easy to spread over many servers. It suits sessions, carts and caches. You can only find what you have the key for.
- **Document**, such as MongoDB. Each record is a document with fields and lists inside it. It suits things that are read and saved as a whole, and that don't all have the same fields, like a catalog where a lamp and a rug differ. Questions that cut across documents cost more.
- **Wide-column**, such as Cassandra. Rows are grouped by a key and kept in order within it. It suits a flood of writes that are read back in stretches, such as a year of measurements from each of a million sensors. You build a table for each question, and there are no joins.

**Graph** databases such as Neo4j are a fifth kind. They follow connections over many steps, like friends of friends of friends.

The lines between them are blurry. PostgreSQL can store documents in a column, and DynamoDB can hold lists inside a value and keep items in order. Some relational databases, such as Spanner and CockroachDB, spread their writes over many servers. The price is slower writes, because the servers have to agree first.

## Start with a relational one

For the clinic, choose the relational database. It answers all three calls, and "no slot may be booked twice" is a rule the database can enforce by itself, with a [unique constraint](/#/lessons/db-constraints) on the vet and the start of the slot. If visits could start at any minute, 9:00 to 9:30 and 9:15 to 9:45 would both get past that. PostgreSQL has an **exclusion constraint** for it, which refuses time ranges that overlap. Most apps are like this. One server handles thousands of simple queries a second, and [indexes](/#/lessons/db-indexes), replicas and a cache take it further.

What would change that is a number or a promise from the first two steps of the design:

- More writes than one server can take, where each belongs to one of many keys, such as a sensor's id.
- One lookup by key that has to be fast at any size, and hardly any other question.
- Records so different from each other that a table would be mostly empty.

You can also use two. Bookings stay in the relational database, and the measurements from a million collars go to a wide-column one. Each extra database is one more to run, back up and keep in step.

## The price of storing it twice

A relational database usually stores each fact once, which is called **normalized**. To answer in one read, the others often store copies of a fact wherever it's needed, which is called **denormalized**. Then a vet changes her name.

```ts
const visits = Array.from({ length: 6000 }, (_, i) => ({ pet: i % 2000, vet: i % 4 }));
const vets = [0, 1, 2, 3].map((id) => ({ id, name: `vet ${id}` }));

const petsSeenByHer = new Set(visits.filter((visit) => visit.vet === 1).map((visit) => visit.pet));

console.log('stored once, rows to change:', vets.filter((vet) => vet.id === 1).length);
console.log('stored in each pet, documents to change:', petsSeenByHer.size);
```

```output
stored once, rows to change: 1
stored in each pet, documents to change: 500
```

If the program stops halfway, some pets have her old name and some the new one. Sometimes a copy is right as it is. A receipt should keep the price from the day it was printed. For each copy, decide who updates it and how long it may be wrong.

## What NoSQL doesn't mean

- **It doesn't mean no transactions.** DynamoDB and MongoDB both have ACID transactions over several items or documents. They cost more than single writes, so designs there try to keep what changes together in one item.
- **It doesn't mean no schema.** If the database doesn't check the fields, your code depends on them all the same, and it meets documents from three years ago. MongoDB can check them for you if you ask it to.
- **It doesn't mean it scales by itself.** The data is split by a key you choose. If everyone wants the same key, one server does all the work, as in [Sharding](/#/lessons/system-splitting-data).

## What to weigh up

- **Which question comes most often, and which must be fast?** They're not always the same one. Design for those two first.
- **What must never be half done?** If a change touches several records, look at how the database keeps them together before you choose it.
- **Who will run it?** A database your team knows, or one you can rent, beats a slightly better fit that nobody can repair at night.
- **How would you leave?** Moving years of data to another model is one of the slowest projects there is. Choose the one you'd regret least.
- **Say why, not only which.** "Relational, because bookings need a rule across rows, and 40 writes a second is far below what one server takes" is an answer. "Postgres, I like it" isn't.

**Try it:** the clinic now wants a list of all pets that weigh over 40 kilos. What does each of the two designs have to do for it?

## Explain it

Answer out loud before you open the points: **would you use SQL or NoSQL for this, and why?**

<details>
<summary>What a good answer covers</summary>

- Start from the queries: what's looked up by what, how often, and what has to change together.
- A relational database is the usual first choice, because it answers new questions and enforces rules.
- Key-value for lookups by one key, document for things read as a whole, wide-column for very many writes read back in order.
- What would change the choice: more writes than one server takes, or one simple lookup at a very large scale.
- NoSQL databases can have transactions and schemas. The cost is in the questions you didn't plan for.
- Copies make reads quick and changes harder.

</details>
