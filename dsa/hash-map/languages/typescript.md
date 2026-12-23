In TypeScript this is `Map`, and `Set` when you only need the keys. Both remember the order things were added.

```ts
const stock = new Map([['tea', 12]]);
stock.set('rice', 40);
stock.set('tea', 11);

console.log(stock.get('tea'), stock.get('salt'), stock.has('rice'), stock.size);
for (const [item, count] of stock) console.log(`${item}: ${count}`);
```

```output
11 undefined true 2
tea: 11
rice: 40
```

A plain object can stand in for one when you know the keys in advance. For keys that come from data, use `Map`. An object turns every key into text, puts whole numbers first whatever order you added them in, and starts out with inherited names such as `constructor`.

Objects used as keys are compared by identity, so an equal-looking one won't be found. You can't supply your own hash. Make a text key from the parts instead.

```ts
const visited = new Set<object>([{ row: 1, column: 2 }]);
console.log(visited.has({ row: 1, column: 2 }));

const cells = new Set<string>();
const cellKey = (row: number, column: number) => `${row},${column}`;
cells.add(cellKey(1, 2));
console.log(cells.has(cellKey(1, 2)));
```

```output
false
true
```

A `WeakMap` holds its keys without keeping them alive. Use it to attach data to an object that someone else owns.
