> **Boolean logic** is the algebra of values that are either true or false. You combine them with and (`&&`), or (`||`) and not (`!`), and fixed rules tell you when two conditions mean the same.

Every `if` relies on it. A single condition is easy to read. Mistakes start when you need its opposite, or when several flags describe one thing, and they rarely cause an error message. The wrong branch simply runs.

## The opposite of a condition

An editor lets you publish an article once it has a title and an author: `hasTitle && hasAuthor`. The Publish button needs the opposite, a condition for when it's disabled. It's tempting to put a `!` in front of each part and leave the `&&` as it is. With two values there are only four cases, so you can compare the versions in all of them:

```ts
const answers = [true, false];

for (const hasTitle of answers) {
  for (const hasAuthor of answers) {
    const disabled = !(hasTitle && hasAuthor);
    const tempting = !hasTitle && !hasAuthor;
    const correct = !hasTitle || !hasAuthor;
    console.log(`Title: ${hasTitle}, author: ${hasAuthor}`);
    console.log(`  Disabled: ${disabled}, tempting: ${tempting}, correct: ${correct}`);
  }
}
```

```output
Title: true, author: true
  Disabled: false, tempting: false, correct: false
Title: true, author: false
  Disabled: true, tempting: false, correct: true
Title: false, author: true
  Disabled: true, tempting: false, correct: true
Title: false, author: false
  Disabled: true, tempting: true, correct: true
```

The tempting version is wrong in the two cases where only one thing is missing. It would leave the button enabled for an article without an author. When you move a `!` inside the parentheses, `&&` becomes `||`, and `||` becomes `&&`. These two rules are called **De Morgan's laws**:

- `!(a && b)` is the same as `!a || !b`
- `!(a || b)` is the same as `!a && !b`

## A condition that's never true

A help desk is open from 9:00 until 17:00, and its site shows a message in the other hours. Here are three ways to find those hours:

```ts
const hours = [7, 9, 13, 17, 20];
const isOpen = (hour: number) => hour >= 9 && hour < 17;

console.log(
  'Closed, with &&:',
  hours.filter((hour) => hour < 9 && hour >= 17),
);
console.log(
  'Closed, with ||:',
  hours.filter((hour) => hour < 9 || hour >= 17),
);
console.log(
  'Closed, with !isOpen:',
  hours.filter((hour) => !isOpen(hour)),
);
```

```output
Closed, with &&: []
Closed, with ||: [ 7, 17, 20 ]
Closed, with !isOpen: [ 7, 17, 20 ]
```

No hour is before 9 and after 17 at once, so the first filter finds nothing, and the message would never appear. De Morgan's laws give you the second version: the opposite of `>= 9 && < 17` is `< 9 || >= 17`. Prefer the third one, because the opening hours are written down only once, and a change to them can't be forgotten in a second place.

With `!==`, the same mistake produces a condition that's always true. `status !== 'draft' || status !== 'archived'` holds for every status, since none can be both words. TypeScript refuses to compile that one, but it doesn't notice the hours.

## Asking about a whole list

`every` is a long chain of `&&`, and `some` is a long chain of `||`. A document can be released when everyone who was asked has approved it. This one was never sent to anybody:

```ts
const approvals: boolean[] = [];
const allApproved = approvals.every((approved) => approved);

console.log('Everyone approved:', allApproved);
console.log(
  'Someone approved:',
  approvals.some((approved) => approved),
);
console.log('Can be released:', approvals.length > 0 && allApproved);
```

```output
Everyone approved: true
Someone approved: false
Can be released: false
```

`every` looks for an item that fails, and an empty list has none, so the answer is true. When something depends on all items of a list, decide what an empty list means, and check for it as the last line does.

## How many cases there are

Each value that's true or false doubles the number of cases: two values give 4, three give 8, and ten give 1,024.

```ts
for (const flags of [2, 3, 10]) {
  console.log(`${flags} flags: ${2 ** flags} cases`);
}
```

```output
2 flags: 4 cases
3 flags: 8 cases
10 flags: 1024 cases
```

That's a good reason not to describe one thing with several flags. A request with `isLoading`, `hasFailed` and `isDone` has eight combinations, and several of them make no sense, such as loading and done at the same time. A single `status` that is `'loading'`, `'failed'` or `'done'` has three, and the impossible ones can't occur.

**Try it:** in the first example, change the rule to "has a title or an author". What's the opposite now?
