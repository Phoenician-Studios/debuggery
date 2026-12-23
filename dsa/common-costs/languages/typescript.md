JavaScript numbers are exact up to about 9 quadrillion, which is 2⁵³. Counts that double get there after 53 steps, and then adding 1 stops working. No error, only a wrong number.

```ts
console.log(2 ** 53, 2 ** 53 + 1);
console.log(2n ** 53n + 1n);
console.log(2 ** 53 === 2 ** 53 + 1);
```

```output
9007199254740992 9007199254740992
9007199254740993n
true
```

As a rough guide, expect something like a hundred million simple steps a second. That makes O(n²) with 10,000 items about a second. In a browser that's a second in which nothing on the page responds.
