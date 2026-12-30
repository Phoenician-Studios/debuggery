> A **database** is an organized collection of data, together with the software that stores it and answers queries about it. The way it organizes the data is called its **data model**. **Relational** databases use tables of rows. The others, often called **NoSQL**, use key-value pairs, documents, wide rows or graphs.

A vet's clinic wants an app, and the first meeting is about the database. Somebody says that relational databases don't scale. Somebody else liked the one at their last job. Nobody has said yet what the app will ask the database, and that's what decides which one fits. Moving to another data model later is a slow and risky project, so the question deserves better reasons than these.

## Start with the queries

Write down what the app needs from the database, and how often:

- When a pet comes in, the vet opens all of its visits.
- Every morning, each vet prints their own visits for the day.
- The front desk books one of a vet's half-hour slots, and no slot may be booked twice.

The example stores 6,000 visits of 2,000 pets in two ways. In the first, each pet is a document that contains its visits. In the second, each visit is a row in a table, with an index for each of the two questions. It counts how much the database has to read:

```ts
const visits = Array.from({ length: 6000 }, (_, i) => ({
  pet: `pet ${i % 2000}`,
  vetAndDay: `vet ${i % 4}, day ${i % 250}`,
}));

type Visit = (typeof visits)[number];

function groupBy(field: keyof Visit): Map<string, Visit[]> {
  const groups = new Map<string, Visit[]>();
  for (const visit of visits) {
    groups.set(visit[field], [...(groups.get(visit[field]) ?? []), visit]);
  }
  return groups;
}

const documents = groupBy('pet');
const indexOnPet = groupBy('pet');
const indexOnVetAndDay = groupBy('vetAndDay');

console.log('All visits of a pet');
console.log('  Documents to read:', documents.has('pet 7') ? 1 : 0);
console.log('  Rows to read:', indexOnPet.get('pet 7')?.length);

console.log("A vet's visits today");
console.log('  Documents to read:', documents.size);
console.log('  Rows to read:', indexOnVetAndDay.get('vet 1, day 5')?.length);
```

```output
All visits of a pet
  Documents to read: 1
  Rows to read: 3
A vet's visits today
  Documents to read: 2000
  Rows to read: 12
```

The document is ideal for the first question, because everything about the pet arrives in one read. The second question needs a few visits from many documents, so the database has to open all of them. The table answers both questions well, and probably also the one that somebody will ask next month.

Document databases have indexes too, and one on the visits would solve this case. The difference is in the order in which you decide things. With tables, you store the facts first and can add questions later. With the others, you choose the questions first, and a new one can mean that you have to store the data again in another shape.

## The main kinds

- **Relational**, such as PostgreSQL and MySQL. They have joins between tables, rules that the database enforces, and transactions over any rows. They suit data with many relationships, and questions that change. Growing beyond one server for writes takes work.
- **Key-value**, such as Redis and DynamoDB. You give them a key and get its value. They're very fast and easy to spread over many servers, which suits sessions, shopping carts and caches. You can only find what you have the key for.
- **Document**, such as MongoDB. Each record is a document with fields and lists. They suit things that you read and save as a whole and that don't all have the same fields, such as a catalog with lamps and rugs. Questions about parts of many documents cost more.
- **Wide-column**, such as Cassandra. Rows are grouped by a key, and stored in order within each group. They suit a very large number of writes that you read back in ranges, such as a year of measurements from each of a million sensors. You create a table for each question, and there are no joins.
- **Graph**, such as Neo4j. They follow connections over many steps, such as friends of friends of friends.

The borders aren't sharp. PostgreSQL can store documents in a column, and DynamoDB can keep items in order. Some relational databases, such as Spanner and CockroachDB, spread their writes over many servers. Their writes are slower in return, because the servers have to agree first.

## Start with relational

For the clinic, choose a relational database. It answers all three questions. It can also enforce that no slot is booked twice, with a [unique constraint](/lessons/db-constraints) on the vet and the start of the slot. If visits could start at any minute, 9:00 to 9:30 and 9:15 to 9:45 would both get past that constraint. PostgreSQL has an **exclusion constraint** for this case, which refuses time ranges that overlap.

Many applications are like this one. A single server handles thousands of simple queries a second, and [indexes](/lessons/db-indexes), replicas and a cache take it further. A number or a promise from the first two steps of your design can change the choice:

- There are more writes than one server can take, and each belongs to one of many keys, such as the id of a sensor.
- One lookup by key has to be fast at any size, and there are hardly any other questions.
- The records differ so much from each other that most columns of a table would be empty.

You can also use two databases. The bookings stay in the relational one, and the measurements from a million collars go into a wide-column one. Each additional database is one more to run, to back up and to keep in step.

## Copies of the same fact

A well-designed relational database stores each fact once, which is called **normalized** data. To answer a question with a single read, the others often store copies of a fact wherever it's needed, which is called **denormalized** data. This counts what has to change when one of the four vets gets a new name:

```ts
const visits = Array.from({ length: 6000 }, (_, i) => ({ pet: i % 2000, vet: i % 4 }));
const vets = [0, 1, 2, 3].map((id) => ({ id, name: `vet ${id}` }));

const rows = vets.filter(({ id }) => id === 1);
const documents = new Set(visits.filter(({ vet }) => vet === 1).map(({ pet }) => pet));

console.log('Name stored once, rows to change:', rows.length);
console.log('Name copied into each pet, documents to change:', documents.size);
```

```output
Name stored once, rows to change: 1
Name copied into each pet, documents to change: 500
```

If the program stops halfway, some pets show the old name and some the new one. So decide for each copy who updates it, and how long it may be wrong. Sometimes a copy should never change: a receipt has to keep the price from the day on which it was printed.

## What NoSQL doesn't mean

- **It doesn't mean that there are no transactions.** DynamoDB and MongoDB both have ACID transactions over several items or documents. They cost more than single writes, so it's common to keep what changes together in one item.
- **It doesn't mean that there's no schema.** If the database doesn't check the fields, your code still depends on them, and it will read documents that are three years old. MongoDB can check them for you if you ask it to.
- **It doesn't mean that it scales by itself.** The data is split by a key that you choose. If everybody wants the same key, one server does all the work, as [Sharding](/lessons/system-splitting-data) shows.

## Trade-offs

- **Which question comes most often, and which one has to be fast.** They aren't always the same. Design for those two first.
- **What may never be half done.** If a change affects several records, find out how the database keeps them together before you choose it.
- **Who runs it.** A database that your team knows, or that you can rent, is better than one that fits slightly better and that nobody can repair at night.
- **How you explain the choice.** "Postgres, because I like it" isn't a reason. "Relational, because bookings need a rule across rows, and 40 writes a second is far below what one server can take" is one, and somebody can check it.

**Try it:** the clinic also wants a list of all pets that weigh more than 40 kilos. What does each of the two designs have to do for that?

## Explain it

Answer out loud before you open the points: **would you use SQL or NoSQL for this, and why?**

<details>
<summary>What a good answer covers</summary>

- Start with the queries: what's looked up by what, how often, and what has to change together.
- A relational database is a sound first choice, because it answers new questions and enforces rules.
- Key-value for lookups by one key, document for things read as a whole, wide-column for very many writes read back in ranges.
- What would change the choice: more writes than one server takes, or one simple lookup at a very large scale.
- NoSQL databases can have transactions and schemas. What they cost you is the questions you didn't plan for.
- Copies make reads fast and changes harder.

</details>
