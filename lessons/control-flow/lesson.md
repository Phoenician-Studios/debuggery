> A **condition** is an expression that decides which code runs. A **loop** runs the same code again, for as long as a condition holds or once for each item in a collection.

```ts
const degrees: number = 3;

if (degrees < 0) {
  console.log('Freezing');
} else if (degrees < 10) {
  console.log('Cold');
} else {
  console.log('Mild');
}

const advice = degrees < 5 ? 'Take a coat' : "You'll be fine";
console.log(advice);
```

```output
Cold
Take a coat
```

`&&` means and, `||` means or, and `!` means not. Both `&&` and `||` stop as soon as the answer is known.

## Truthy and falsy

A condition doesn't have to be `true` or `false`. JavaScript converts whatever you give it. These values count as false: `false`, `0`, `0n`, `NaN`, `''`, `null` and `undefined`. Everything else counts as true, empty arrays and objects included.

```ts
const values = [0, '', null, 'no', [], {}];
console.log(values.map((value) => Boolean(value)));

const unread: number | undefined = 0;
console.log(unread ? `${unread} unread` : 'We could not load this');
console.log(unread !== undefined ? `${unread} unread` : 'We could not load this');
```

```output
[ false, false, false, true, true, true ]
We could not load this
0 unread
```

The second line has a real bug: 0 is a good answer, and the condition treats it as a missing one. Say what you mean, as the third line does.

## === and ==

`===` is true when both sides have the same type and the same value. `==` converts one side first, by rules that few people remember. `'' == 0` is true, for example. Use `===`.

## Three loops

```ts
const trees = ['oak', 'birch', 'ash'];

for (const tree of trees) {
  console.log(tree);
}

for (const [i, tree] of trees.entries()) {
  if (i === 1) continue;
  console.log(i, tree);
}

let stock = 20;
let days = 0;
while (stock > 0) {
  stock -= 6;
  days += 1;
}
console.log(`Empty after ${days} days`);
```

```output
oak
birch
ash
0 oak
2 ash
Empty after 4 days
```

- **`for...of`** goes through the items, and is the one to start with. `entries()` gives you the position too.
- **`for (let i = 0; i < n; i++)`** counts. Use it when you need to skip around or go backwards.
- **`while`** is for when you don't know beforehand how often it will run.

`break` leaves the loop, and `continue` goes on with the next round. `for...in` looks like `for...of`, and goes through the names of an object's properties instead. On an array it gives you `'0'`, `'1'`, `'2'`, as strings.

## Changing an array while you loop over it

Removing an item moves the rest forward, and the loop skips one. JavaScript gives no error, so make a new array with `filter` instead.

```ts
const scores = [2, 4, 9, 7];
for (const score of scores) {
  if (score < 5) scores.splice(scores.indexOf(score), 1);
}
console.log(scores);

console.log([2, 4, 9, 7].filter((score) => score >= 5));
```

```output
[ 4, 9, 7 ]
[ 9, 7 ]
```

## switch

```ts
function hours(day: string) {
  switch (day) {
    case 'Saturday':
    case 'Sunday':
      return '10 to 4';
    case 'Holiday':
      return 'closed';
    default:
      return '9 to 6';
  }
}
console.log(hours('Sunday'), hours('Holiday'), hours('Friday'));
```

```output
10 to 4 closed 9 to 6
```

Without a `return` or a `break`, the code runs on into the next case. That's useful for the two weekend days here, and a bug almost everywhere else.
