`Array` is a dynamic array, and the engine does the growing for you. JavaScript has no plain fixed-size array for ordinary values, so the builds above use one and pretend it can't grow. The closest thing to a raw block is a typed array such as `Float64Array`. It holds numbers only, packed side by side, and its length never changes.

```ts
const queue = ['b', 'c'];
queue.push('d');
queue.unshift('a');
console.log(queue, queue.at(-1));

const samples = new Float64Array(3);
samples[0] = 1.5;
samples[3] = 9;
console.log(samples.length, samples[0], samples[3]);
```

```output
[ 'a', 'b', 'c', 'd' ] d
3 1.5 undefined
```

`push` and `pop` work at the end and are fast. `shift`, `unshift` and `splice` may have to move everything after them.

Reading past the end gives `undefined` with no error. TypeScript still says the type is `string`, unless you turn on `noUncheckedIndexedAccess`.

`new Array(3)` makes three empty slots, which `map` and `forEach` skip. Fill them first, or use `Array.from`.

```ts
const skipped = new Array<number>(3).map(() => 7);
const filled = Array.from({ length: 3 }, () => 7);
console.log(skipped.includes(7), filled);
```

```output
false [ 7, 7, 7 ]
```
