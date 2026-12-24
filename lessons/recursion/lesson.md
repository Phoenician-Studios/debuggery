> **Recursion** is when a function calls itself to solve a smaller part of the same problem. It stops at a base case, which is a part simple enough to answer directly.

Some data contains more of itself: folders hold folders, menus hold menus. A loop handles one level. To handle every level, write a function that deals with one item and calls itself for whatever is inside.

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

Read it one level at a time. `totalSize` doesn't need to know how deep the folders go. It trusts that calling it on an inner folder gives the right number, and adds that to its own.

## It has to stop somewhere

Every recursive function needs a case where it doesn't call itself. Above, that's a folder with nothing inside: the loop has nothing to do, and the function returns. When you write one, decide on that case first.

If it never stops, JavaScript gives up once too many calls are waiting on each other.

```ts
function countDown(from: number): string {
  return countDown(from - 1);
}

try {
  countDown(3);
} catch (error) {
  console.log(error instanceof RangeError);
}
```

```output
true
```

This is a **stack overflow**, and the message is "Maximum call stack size exceeded". It nearly always means that the stopping case is missing or never reached. The rest of the time the data really is thousands of levels deep, and then a loop with a stack of your own is the way out.

## Values of any shape

JSON can hold lists and objects inside each other in any mix. Check what you've got, handle the simple values, and call yourself for the rest.

```ts
function countTexts(value: unknown): number {
  if (typeof value === 'string') return 1;
  if (typeof value !== 'object' || value === null) return 0;
  let count = 0;
  for (const inner of Object.values(value)) count += countTexts(inner);
  return count;
}

const recipe = JSON.parse('{ "title": "Soup", "steps": ["Chop", "Boil"], "photo": null }');
console.log(countTexts(recipe));
```

```output
3
```

`typeof null` is `'object'`, which is why `null` needs a check of its own. Without it, `Object.values(null)` throws. `Object.values` works on lists too, so one loop covers both.

## From a list to a tree

Databases and APIs usually send a tree as a flat list, in which each item has the id of its parent. To build the tree, go through the list twice: first make every node and store it in a Map, then connect each one to its parent.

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

Here the children come before their parents. A single pass would look for a parent that isn't in the Map yet. With two passes the order doesn't matter, and the work is still O(n).

## Building a copy

A function that changes something deep inside can return a new value at each level and leave the original alone.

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
