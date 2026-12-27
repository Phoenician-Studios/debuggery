> A **monolith** is an application that's built and deployed as a single unit. A **modular monolith** is a monolith whose code is divided into modules that only use each other through their public interfaces.

The word only describes how an application is deployed. It's often used for old code that nobody dares to change, but that's a problem with [coupling](/lessons/coupling), and an application can have it whether it runs as one program or as thirty. A monolith can also run on many servers at once. Each of them then has the whole application, and a [load balancer](/lessons/system-load-balancing) distributes the requests.

Many applications start as a monolith, and some stay one at a considerable size. In 2020, Shopify's was a modular monolith with more than 2.8 million lines of Ruby. To decide whether yours should stay one, you need to know what a single unit gives you, and what it takes to keep its parts separate.

## What a single unit gives you

A company rents musical instruments to schools. One application keeps track of the rentals and plans the repairs in the workshop, and all of its data is in one database. When a school returns a damaged instrument, the rental has to end and a repair has to be booked.

In this example, `transaction` stands in for a transaction in the database. If something fails inside it, all the changes are undone. An employee enters a returned cello and forgets to describe the damage:

```ts
let tables = { rentals: ['cello', 'flute'], repairs: [] as string[] };

function transaction(change: () => void): void {
  const before = structuredClone(tables);
  try {
    change();
  } catch (error) {
    tables = before;
    throw error;
  }
}

function endRental(instrument: string): void {
  tables.rentals = tables.rentals.filter((rented) => rented !== instrument);
}

function bookRepair(instrument: string, damage: string): void {
  if (damage === '') throw new Error('Describe the damage');
  tables.repairs.push(`${instrument}, ${damage}`);
}

function takeBack(instrument: string, damage: string): void {
  try {
    transaction(() => {
      endRental(instrument);
      bookRepair(instrument, damage);
    });
    console.log('Taken back:', instrument);
  } catch (error) {
    console.log('Not taken back:', (error as Error).message);
  }
  console.log(tables);
}

takeBack('cello', '');
takeBack('cello', 'broken bridge');
```

```output
Not taken back: Describe the damage
{ rentals: [ 'cello', 'flute' ], repairs: [] }
Taken back: cello
{ rentals: [ 'flute' ], repairs: [ 'cello, broken bridge' ] }
```

The rental had already ended when the repair was refused, and the transaction undid that. So the two always agree, and nobody had to write code for the case that only half of it worked.

The rest is just as simple. The call to `bookRepair` can't time out, because it never leaves the process. If it fails, one stack trace shows the whole way there. If somebody renames it, the compiler finds every caller, and a single release contains the change on both sides.

## Boundaries that hold

It's just as easy to write a call that shouldn't be there. Any code in the application can import any other, so sooner or later, a developer in a hurry lets the reminder for unpaid invoices read the table of the rentals directly. After some years of this, every part knows how the others work inside, and no change is safe anymore. An application without a recognizable structure is known as a **big ball of mud**.

A modular monolith is meant to prevent that. The code is divided by what the business does, here `rentals`, `billing` and `workshop`. Each module has a **public interface**, for example the functions that its `index.ts` exports, and everything else in it is private.

Folders alone don't enforce this, because nothing stops somebody who has never heard of the rule. The build has to check it. This goes through the imports of the application and reports each one that goes around a public interface:

```ts
const imports = [
  { file: 'billing/invoice.ts', uses: 'billing/letter.ts' },
  { file: 'billing/invoice.ts', uses: 'rentals/index.ts' },
  { file: 'billing/reminder.ts', uses: 'rentals/table.ts' },
  { file: 'workshop/repair.ts', uses: 'rentals/index.ts' },
];

const moduleOf = (path: string) => path.split('/')[0];

for (const { file, uses } of imports) {
  const isSameModule = moduleOf(file) === moduleOf(uses);
  if (!isSameModule && !uses.endsWith('/index.ts')) {
    console.log(`${file} may not import ${uses}`);
  }
}
```

```output
billing/reminder.ts may not import rentals/table.ts
```

You don't have to write such a check yourself. ESLint's `no-restricted-imports` rule can do it for TypeScript, ArchUnit or Spring Modulith for Java, and Import Linter for Python.

None of them notices a query, though. If the billing module reads the table of the rentals with SQL, it depends on how rentals are stored, and there's no import to report. So each module also has **its own tables**, and the others ask the module instead of the database. If each module gets a schema and a database user of its own, the database enforces that too. In return, you give up some joins: a list of schools with unpaid invoices now needs one question to `billing` and one to `rentals`.

## When one unit isn't enough

A single unit also means that everything in it is released together, runs together and fails together. For each of these there's something to try before you divide the application:

| What you notice                                       | What to try first                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Teams wait for each other's changes before a release  | Release smaller changes more often, with unfinished work behind a feature flag       |
| One part needs far more computing power than the rest | Give its work to a separate [worker](/lessons/system-queues) that runs the same code |
| A memory leak in one part stops all the others        | Run several copies, and restart one that's no longer healthy                         |
| Every change waits an hour for the tests              | Only run the tests of the modules that a change can affect                           |

If that doesn't help, [microservices](/lessons/microservices) may be worth what they cost. Even then, the modules were no detour. A part with a clean interface and its own tables is much easier to move into a service than one that everybody reaches into.

## Trade-offs

- **How much structure you need yet.** A few thousand lines and one team don't need enforced interfaces. Folders that follow the business are enough, and you can add the check when the second team arrives.
- **How sure you are of the boundaries.** In a monolith, you move a function to another module in one commit. Between two services, the same move changes two APIs and maybe two databases. That's the best argument for starting with a monolith, because you know the least about your boundaries at the beginning. Not everybody agrees: others say that an application which starts as one unit rarely gets the boundaries that it needs later.
- **One of everything.** All the modules share a language, a framework and a database, and an upgrade concerns every team.
- **One failure for all.** Several copies help when a server breaks. They don't help against a bug that every copy has.

**Try it:** the workshop needs the phone number of the school that rented a cello. It's in `rentals/table.ts`, and `rentals/index.ts` doesn't offer it. Add the quick solution to the list of imports, and run the check. What would you change instead?

## Explain it

Answer out loud before you open the points: **what is a modular monolith, and why would you choose one?**

<details>
<summary>What a good answer covers</summary>

- It's one application that's deployed as a single unit, divided into modules that only use each other's public interfaces.
- You keep function calls, transactions and a single release, with no network between the parts.
- The build has to check the boundaries. Each module also has its own tables, because a query goes around an interface as well.
- A boundary is much easier to move than one between services, which helps while you're still finding out where it belongs.
- Everything is still released, scaled and stopped together. When that becomes the problem, a module with a clean interface can move into a service.

</details>
