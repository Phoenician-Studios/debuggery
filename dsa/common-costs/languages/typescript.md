In JavaScript, whole numbers are exact up to 2⁵³, which is about 9 quadrillion. A count that doubles reaches that after 53 steps, and from there on adding 1 can have no effect. You don't get an error, only a wrong number:

```ts
console.log('2 ** 53:', 2 ** 53);
console.log('2 ** 53 + 1:', 2 ** 53 + 1);
console.log('The same as a BigInt:', 2n ** 53n + 1n);
```

```output
2 ** 53: 9007199254740992
2 ** 53 + 1: 9007199254740992
The same as a BigInt: 9007199254740993n
```

A `BigInt`, written with an `n` at the end, stays exact at any size.

As a rough guide, plan with a hundred million simple steps a second. O(n²) with 10,000 items then takes about a second, and in a browser, nothing on the page responds during that time. A loop that only compares numbers can be ten times as fast as that, but most steps do more.
