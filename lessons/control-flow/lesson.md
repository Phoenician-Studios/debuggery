## conditions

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

The last lines use the **conditional operator**, `condition ? a : b`, which picks one of two values. It suits a short choice like this one. For anything longer, an `if` is easier to read.

## combining

```ts
interface User {
  name: string;
}

function greet(user: User | null) {
  if (user !== null && user.name !== '') {
    return `Hello, ${user.name}`;
  }
  return 'Hello';
}

console.log(greet({ name: 'Ana' }));
console.log(greet(null));
```

```output
Hello, Ana
Hello
```

`&&` means "and", `||` means "or", and `!` means "not". In the second call, `user` is `null`, so `user.name` is never read and nothing fails.

## truth

```ts
const unread: number | undefined = 0;

console.log(unread ? `${unread} unread` : 'We could not load this');
console.log(unread !== undefined ? `${unread} unread` : 'We could not load this');
```

```output
We could not load this
0 unread
```

JavaScript accepts any value as a condition and converts it. A few values, such as `0`, `''`, `null` and `undefined`, count as false and are called **falsy**. All others are **truthy**. The first condition therefore treats 0 as a missing answer. The complete list is in the lesson on [converting values](/lessons/conversions).

When you compare two values, use `===`, which is called strict equality. The older `==`, loose equality, first converts the values if their types differ, and the results are often surprising.

## choosing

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

Without a `return` or a `break`, a `switch` continues into the next case, which is called **fall-through**. That's useful for the two weekend days here, and a bug almost everywhere else.

If each value only leads to another value, an object that maps one to the other is shorter: `{ Saturday: '10 to 4', Sunday: '10 to 4' }`.

## loops

```ts
const trees = ['oak', 'birch', 'ash'];

for (const tree of trees) {
  console.log(tree);
}

for (const [i, tree] of trees.entries()) {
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
1 birch
2 ash
Empty after 4 days
```

`for...of` goes through the items, and `entries()` adds the index. To count without a list, or to go backward, use a loop with a counter, such as `for (let i = 0; i < n; i++)`.

`for...in` looks almost the same as `for...of`, and goes through the names of an object's properties instead. On an array, it gives you the indexes, and as strings: `'0'`, `'1'`, `'2'`.

## removing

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

The loop left a 4 behind, and JavaScript didn't report anything. After 2 was removed, 4 moved to index 0. The loop went on with index 1, so it never looked at the 4.

`filter` leaves the original alone and returns a new array with the items to keep, so there's nothing to skip.

## explaining

<details>
<summary>What a good answer covers</summary>

- Removing an item moves all of the later ones forward by one place.
- The loop goes on to the next index, so it skips the item that has just moved into the current one.
- JavaScript reports no error, so the mistake only shows in the result.
- Build a new array with the items to keep, with `filter`.

</details>
