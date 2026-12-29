In TypeScript, use `Map`, or `Set` when you only need the keys. Both iterate in insertion order, which is the order in which the keys were added.

```ts
const stock = new Map([['tea', 12]]);
stock.set('rice', 40);
stock.set('tea', 11);

console.log(stock);
console.log('Tea:', stock.get('tea'));
console.log('Salt:', stock.get('salt'));
console.log('Is there rice?', stock.has('rice'));
```

```output
Map(2) { 'tea' => 11, 'rice' => 40 }
Tea: 11
Salt: undefined
Is there rice? true
```

A plain object works too when you know the keys in advance. For keys that come from data, use `Map`. An object converts every key except a symbol to a string, lists keys that are non-negative integers first whatever order you added them in, and already has inherited properties such as `constructor`.

When the keys are objects, `Map` and `Set` compare them by identity, so they don't find another object with the same content. You can't give them a hash function of your own either. Build a string key from the parts instead:

```ts
const cells = new Set<object>([{ row: 1, column: 2 }]);
console.log('Same content:', cells.has({ row: 1, column: 2 }));

const cellKey = (row: number, column: number) => `${row},${column}`;
const cellKeys = new Set([cellKey(1, 2)]);
console.log('Same string:', cellKeys.has(cellKey(1, 2)));
```

```output
Same content: false
Same string: true
```

A `WeakMap` holds its keys weakly: an entry doesn't keep its key from being garbage-collected. Use it to attach data to an object that other code owns. When the object is collected, your data goes with it.
