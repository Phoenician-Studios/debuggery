`sort` changes the array and returns the same one. `toSorted` doesn't touch it and returns a new one. Both are stable.

Without an argument, both compare the items as strings, even if they're numbers. So always pass a function for numbers. It returns a negative number if `a` comes first, a positive one if `b` does, and 0 if they're equal.

```ts
const prices = [30, 4, 100];
console.log('As strings:', prices.toSorted());
console.log(
  'As numbers:',
  prices.toSorted((a, b) => a - b),
);
console.log('Unchanged:', prices);
```

```output
As strings: [ 100, 30, 4 ]
As numbers: [ 4, 30, 100 ]
Unchanged: [ 30, 4, 100 ]
```

To decide ties with a second rule, use `||`. It goes on to the second comparison when the first one returns 0. For names that people will read, use `localeCompare`. It treats "é" like an "e", and it doesn't put all the lowercase names at the end:

```ts
const people = [
  { name: 'emma', city: 'Oslo' },
  { name: 'Zoe', city: 'Lima' },
  { name: 'émile', city: 'Oslo' },
];
people.sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
for (const { city, name } of people) console.log(`${city}: ${name}`);
```

```output
Lima: Zoe
Oslo: émile
Oslo: emma
```

A function that returns a boolean, such as `(a, b) => a > b`, doesn't work, because it can never say that `a` comes first. TypeScript reports it as an error.
