> **Recursion** is a technique in which a function calls itself to solve a smaller part of the same problem. It stops at a **base case**, which is a part simple enough to answer directly.

Some data contains more of itself. Folders hold folders, comments have replies that have replies, and a menu can open another menu. A loop handles one level of that, and you don't know in advance how many there are. With recursion, you write a function that deals with one item, and calls itself for whatever is inside.

This one adds up the size of a folder and of everything in it:

```ts
interface Folder {
  name: string;
  sizeMb: number;
  folders: Folder[];
}

function totalSize(folder: Folder): number {
  let total = folder.sizeMb;
  for (const inner of folder.folders) total += totalSize(inner);
  return total;
}

const music: Folder = {
  name: 'Music',
  sizeMb: 10,
  folders: [
    { name: 'Live', sizeMb: 200, folders: [] },
    { name: 'Studio', sizeMb: 30, folders: [{ name: 'Demos', sizeMb: 5, folders: [] }] },
  ],
};
console.log(totalSize(music));
```

```output
245
```

If you try to follow every call in your head, it gets confusing quickly. Read it one level at a time instead. Assume that `totalSize` returns the right number for an inner folder, and check only that this level adds it up correctly. The function doesn't need to know how deep the folders go.

## It has to stop somewhere

Every recursive function needs a case in which it doesn't call itself. For the folders, that's a folder with nothing inside: the loop has nothing to do, and the function returns. When you write such a function, decide on that case first. Then check that each call works on something smaller, so that it always gets closer to that case.

This function has no base case, so it counts down forever:

```ts
function countDown(from: number): string {
  return countDown(from - 1);
}

try {
  countDown(3);
} catch {
  console.log('Stack overflow');
}
```

```output
Stack overflow
```

A call that hasn't returned yet takes up space on the [call stack](/lessons/stacks), and that space is limited. Using it up is called a **stack overflow**, and JavaScript throws an error. In Chrome, Safari and Node.js, that's a `RangeError` with the message "Maximum call stack size exceeded". In Firefox, it's an `InternalError` that says "too much recursion".

It nearly always means that the base case is missing or never reached. Sometimes the data really is thousands of levels deep. Then use a loop, and keep the items that are still to do on a stack of your own, because an array has far more room than the call stack.

## Values of any shape

JSON can hold arrays and objects inside each other in any mix. To go through all of it, check what you have, handle the simple values directly, and call the function again for the rest. This one counts the strings in a recipe:

```ts
function countStrings(value: unknown): number {
  if (typeof value === 'string') return 1;
  if (typeof value !== 'object' || value === null) return 0;
  let count = 0;
  for (const inner of Object.values(value)) count += countStrings(inner);
  return count;
}

const recipe = JSON.parse('{ "title": "Soup", "steps": ["Chop", "Boil"], "photo": null }');
console.log(countStrings(recipe));
```

```output
3
```

`typeof null` is `'object'`, which is why `null` needs a check of its own. Without it, `Object.values(null)` would throw. `Object.values` works on arrays too, so one loop covers both.

## From a list to a tree

Databases and APIs often send a tree as a flat list, in which each item has the id of its parent. Your code then has to build the tree.

Go through the list twice. First create every node and store it in a Map, and then connect each one to its parent. Here, a company sends its departments:

```ts
interface Department {
  id: number;
  name: string;
  parentId: number | null;
}
interface TreeNode extends Department {
  children: TreeNode[];
}

function buildTree(departments: readonly Department[]): TreeNode[] {
  const nodes = new Map(departments.map((d) => [d.id, { ...d, children: [] as TreeNode[] }]));
  const roots: TreeNode[] = [];
  for (const node of nodes.values()) {
    const siblings = node.parentId === null ? roots : nodes.get(node.parentId)?.children;
    if (!siblings) throw new Error(`${node.name} has an unknown parent: ${node.parentId}`);
    siblings.push(node);
  }
  return roots;
}

function outline(nodes: readonly TreeNode[], depth = 0): string[] {
  return nodes.flatMap((node) => [
    '  '.repeat(depth) + node.name,
    ...outline(node.children, depth + 1),
  ]);
}

const tree = buildTree([
  { id: 3, name: 'Web', parentId: 2 },
  { id: 2, name: 'Engineering', parentId: 1 },
  { id: 1, name: 'Company', parentId: null },
]);
console.log(outline(tree).join('\n'));
```

```output
Company
  Engineering
    Web
```

In this list, the children come before their parents. A single pass would look for a parent that isn't in the Map yet. With two passes, the order doesn't matter, and the work is still O(n).

## Building a copy

Sometimes you want to change something deep inside a tree without touching the original, for example because React compares the old one with the new one. Then the function returns a new object at each level. This one writes every label of a menu in capitals:

```ts
type Menu = { label: string; items: Menu[] };

const shout = ({ label, items }: Menu): Menu => ({
  label: label.toUpperCase(),
  items: items.map(shout),
});

const menu: Menu = { label: 'File', items: [{ label: 'Open', items: [] }] };
console.log(shout(menu).items[0]);
console.log(menu.label);
```

```output
{ label: 'OPEN', items: [] }
File
```

The original menu still says "File".

## Explain it

Answer out loud before you open the points: **what does a recursive function need, and what can go wrong?**

<details>
<summary>What a good answer covers</summary>

- A base case that it answers directly, without calling itself.
- A recursive case that works on something smaller, so it always gets closer to the base case.
- Every call that hasn't returned takes space on the call stack. Too many cause a stack overflow.
- The fix for very deep data is a loop with a stack of your own.
- It suits data that contains more of itself, such as trees.

</details>
