> A **stack** is a collection in which the last item added is the first one removed, known as **LIFO** (last in, first out). You push items onto the top and pop them off the top.

The undo button of an editor works this way, because it always takes back the most recent change. In JavaScript, an array with `push` and `pop` is all you need:

```ts
const undo: string[] = [];
undo.push('typed a title');
undo.push('made it bold');
console.log(undo.pop());
console.log(undo.pop());
console.log(undo.pop());
```

```output
made it bold
typed a title
undefined
```

If you pop an empty stack, you get `undefined` and no error. TypeScript knows that, and the type of `undo.pop()` is `string | undefined`.

## When to use one

Think of a stack whenever things nest: folders inside folders, tags inside tags, brackets inside brackets. Whatever was opened last has to be closed first, and a stack returns items in exactly that order.

Programs run on one themselves. The **call stack** holds the functions that have been called and haven't returned yet. The one on top has to finish before the one below it can go on.

In this example, a program reads an outline of a garden. Each line starts with its depth, and the program prints the full path to every entry. The stack holds the headings that it's currently inside:

```ts
const outline = ['0 Garden', '1 Beds', '2 Tomatoes', '1 Shed'];
const inside: string[] = [];

for (const line of outline) {
  const depth = Number(line[0]);
  const name = line.slice(2);
  while (inside.length > depth) inside.pop();
  inside.push(name);
  console.log(inside.join(' > '));
}
```

```output
Garden
Garden > Beds
Garden > Beds > Tomatoes
Garden > Shed
```

When `Shed` arrives at depth 1, the loop pops `Tomatoes` and then `Beds`. `Garden` is left on top, and that's the parent of `Shed`. A list of headings alone couldn't tell you that. You need to know which ones are still open.

## What it costs

`push` and `pop` work at the end of the array, and take about the same short time however long it is: `pop` is O(1), and `push` is O(1) [amortized](/dsa/dynamic-array), because the array has to grow now and then. `shift` and `unshift` work at the front, and may have to move every other item. So keep the top of the stack at the end.
