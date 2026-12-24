> **Boolean logic** is working with values that are either true or false, combined with and (`&&`), or (`||`) and not (`!`).

You're building an editor where an article can be published once it has a title and an author: `hasTitle && hasAuthor`. Now the Publish button needs the opposite, a condition for when it's disabled.

`&&` needs both sides to be true, `||` needs at least one, and `!` flips the answer. So it's tempting to put a `!` in front of each part and leave the `&&` alone. With two conditions there are only four cases, so you can check them all.

```ts
const answers = [true, false];
for (const hasTitle of answers) {
  for (const hasAuthor of answers) {
    const disabled = !(hasTitle && hasAuthor);
    const tempting = !hasTitle && !hasAuthor;
    const correct = !hasTitle || !hasAuthor;
    console.log(`title ${hasTitle}, author ${hasAuthor}:`, { disabled, tempting, correct });
  }
}
```

```output
title true, author true: { disabled: false, tempting: false, correct: false }
title true, author false: { disabled: true, tempting: false, correct: true }
title false, author true: { disabled: true, tempting: false, correct: true }
title false, author false: { disabled: true, tempting: true, correct: true }
```

The tempting version is wrong in the two middle rows, where only one thing is missing. When you move a `!` inside the parentheses, `&&` becomes `||`, and `||` becomes `&&`. These are called De Morgan's laws:

- `!(a && b)` is the same as `!a || !b`
- `!(a || b)` is the same as `!a && !b`

## The condition that's never true

A help desk is open from 9:00 until 17:00. Which hours are closed?

```ts
const hours = [7, 9, 13, 17, 20];
const isOpen = (hour: number) => hour >= 9 && hour < 17;
console.log(hours.filter((hour) => hour < 9 && hour >= 17));
console.log(hours.filter((hour) => hour < 9 || hour >= 17));
console.log(hours.filter((hour) => !isOpen(hour)));
```

```output
[]
[ 7, 17, 20 ]
[ 7, 17, 20 ]
```

No hour is before 9 and after 17 at once, so the first filter finds nothing. De Morgan gives you the second one: turning `>= 9 && < 17` around makes it `< 9 || >= 17`. The third is the safest, because the opening hours are written down only once.

The same mistake with `!==` goes the other way. `status !== 'draft' || status !== 'archived'` is always true, since a status can't be both words. TypeScript refuses to compile that one, but it won't notice the hours.

## Asking about a whole list

`every` is a long chain of `&&`, and `some` is a long chain of `||`. An empty list has an answer too, and it can surprise you.

```ts
const approvals: boolean[] = [];
console.log(approvals.every((approved) => approved));
console.log(approvals.some((approved) => approved));
```

```output
true
false
```

`every` looks for an item that fails, and an empty list has none. So if "everyone approved" unlocks something, check that somebody was asked as well.

## How many cases there are

Each yes-or-no value doubles the number of cases: two give 4, three give 8, and ten give 1,024.

```ts
for (const flags of [1, 2, 3, 10]) {
  console.log(`${flags} flags: ${2 ** flags} cases`);
}
```

```output
1 flags: 2 cases
2 flags: 4 cases
3 flags: 8 cases
10 flags: 1024 cases
```

This is a good reason to avoid piling up flags. A request with `isLoading`, `hasFailed` and `isDone` has eight combinations, and only a few of them make sense. One `status` that is `'loading'`, `'failed'` or `'done'` has three, and all of them do.

**Try it:** in the first example, change the rule to "has a title or an author", and turn that around.
