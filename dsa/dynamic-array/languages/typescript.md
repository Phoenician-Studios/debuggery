`Array` is a dynamic array, and the engine makes it grow for you. JavaScript has no array with a fixed size for ordinary values, so the builds above use a normal one and never let it grow by itself.

The closest thing to a plain block of memory is a typed array such as `Float64Array`. It holds only numbers, one next to the other, and if you create it as in this example, its length is fixed:

```ts
const letters = ['b', 'c'];
letters.push('d');
letters.unshift('a');
console.log(letters);
console.log('Last:', letters.at(-1));

const samples = new Float64Array(3);
samples[0] = 1.5;
samples[3] = 9;
console.log('Length:', samples.length);
console.log('Index 0:', samples[0]);
console.log('Index 3:', samples[3]);
```

```output
[ 'a', 'b', 'c', 'd' ]
Last: d
Length: 3
Index 0: 1.5
Index 3: undefined
```

The array of samples has no index 3, so the 9 is dropped without an error.

`push` and `pop` work at the end and are fast. `shift`, `unshift` and `splice` may have to move everything that comes after.

If you read past the end of any array, you get `undefined` and no error. For a `string[]`, TypeScript still says that the value is a `string`, unless the compiler option `noUncheckedIndexedAccess` is on.

`new Array(3)` creates three empty slots, and `map` and `forEach` skip those. To create an array with a value in every slot, use `Array.from`:

```ts
const skipped = new Array<number>(3).map(() => 7);
const filled = Array.from({ length: 3 }, () => 7);
console.log('Values set by map:', Object.keys(skipped).length);
console.log('Values set by Array.from:', Object.keys(filled).length);
```

```output
Values set by map: 0
Values set by Array.from: 3
```
