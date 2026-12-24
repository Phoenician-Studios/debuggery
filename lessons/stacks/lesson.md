> A **stack** is a collection where the last item added is the first one removed, known as LIFO. You push items onto the top and pop them off the top.

In JavaScript, an array with `push` and `pop` is all you need.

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

Popping an empty stack gives `undefined` instead of an error. TypeScript knows that, and the type of `undo.pop()` is `string | undefined`.

## When to reach for one

Use a stack when things nest: folders in folders, tags in tags, calls inside calls. Programs run on one themselves: the **call stack** holds the functions that have been called and haven't returned yet. Whatever opened last has to finish before the thing around it can.

Here's an outline where each line is indented under its parent. The stack holds the headings we're currently inside.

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

When `Shed` arrives at depth 1, the loop pops `Tomatoes` and then `Beds`, and `Garden` is left on top as its parent.

`push` and `pop` both take the same short time however long the array is, O(1) on average. `shift` and `unshift` work on the front instead, and they may have to move every other item.
