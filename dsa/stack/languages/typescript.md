TypeScript has no class for a stack. You use an array and only call `push` and `pop`:

```ts
const undo: string[] = [];
undo.push('write title');
undo.push('add photo');

console.log('Top:', undo.at(-1));
console.log('Popped:', undo.pop());
console.log('Popped:', undo.pop());
console.log('Popped:', undo.pop());
```

```output
Top: add photo
Popped: add photo
Popped: write title
Popped: undefined
```

`pop` on an empty array returns `undefined` and doesn't throw. With `strict` on, its type is `string | undefined`, so the compiler makes you handle that case. The same goes for `at(-1)`. `undo[undo.length - 1]` can be `undefined` as well, but the compiler doesn't say so by default.

Recursion that goes too deep ends with `RangeError: Maximum call stack size exceeded`, or in Firefox with `InternalError: too much recursion`. How deep it can go depends on the engine and on how much each call has to remember. An array of your own has no such limit. This one adds up a list that's nested 100,000 levels deep:

```ts
type Nested = (number | Nested)[];

function sum(list: Nested): number {
  const waiting: (number | Nested)[] = [list];
  let total = 0;
  while (waiting.length > 0) {
    const next = waiting.pop();
    if (Array.isArray(next)) {
      for (const item of next) waiting.push(item);
    } else {
      total += next ?? 0;
    }
  }
  return total;
}

let deep: Nested = [1];
for (let depth = 0; depth < 100_000; depth += 1) deep = [1, deep];
console.log('Sum:', sum(deep));
```

```output
Sum: 100001
```

The items are pushed one at a time for a reason. `waiting.push(...next)` is shorter, but it passes every item as an argument of its own, and arguments need room on the call stack too. With a list of a few hundred thousand items, it throws an error as well.
