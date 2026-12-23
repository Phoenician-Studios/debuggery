In TypeScript a stack is an array you only `push` to and `pop` from. There's no separate class.

```ts
const undo: string[] = [];
undo.push('write title');
undo.push('add photo');

console.log(undo.at(-1));
console.log(undo.pop(), undo.pop(), undo.pop());
```

```output
add photo
add photo write title undefined
```

`pop` on an empty array gives `undefined` and doesn't throw. With `strict` on, its type is `string | undefined`, so the compiler makes you deal with it. `undo[undo.length - 1]` has the same gap and the compiler stays quiet about it by default, so prefer `at(-1)`.

Very deep recursion ends with `RangeError: Maximum call stack size exceeded`. How deep you can go depends on the engine and on how much each call keeps. Moving the work to an array of your own takes that limit away.

```ts
type Nested = (number | Nested)[];

function sum(list: Nested): number {
  const waiting: (number | Nested)[] = [list];
  let total = 0;
  while (waiting.length > 0) {
    const next = waiting.pop();
    if (Array.isArray(next)) waiting.push(...next);
    else total += next ?? 0;
  }
  return total;
}

let deep: Nested = [1];
for (let depth = 0; depth < 100_000; depth += 1) deep = [1, deep];
console.log(sum(deep));
```

```output
100001
```
