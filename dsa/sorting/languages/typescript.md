`sort` changes the array and returns the same one. `toSorted` leaves it alone and returns a new one. Both are stable.

With no arguments they compare items as text, even numbers. Always pass a function for numbers. It returns a negative number when `a` goes first, a positive one when `b` does, and 0 for a tie.

```ts
const prices = [30, 4, 100];
console.log(prices.toSorted());
console.log(prices.toSorted((a, b) => a - b));
console.log(prices);
```

```output
[ 100, 30, 4 ]
[ 4, 30, 100 ]
[ 30, 4, 100 ]
```

For a second rule on ties, use `||`. It moves on when the first result is 0. For names people will read, `localeCompare` puts "émile" near "emma" and doesn't send lower case to the end.

```ts
const people = [
  { name: 'emma', city: 'Oslo' },
  { name: 'Zoe', city: 'Lima' },
  { name: 'émile', city: 'Oslo' },
];
people.sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
console.log(people.map(({ name }) => name));
```

```output
[ 'Zoe', 'émile', 'emma' ]
```

Returning a boolean, as in `(a, b) => a > b`, doesn't work. It never gives a negative number, and TypeScript refuses it.
