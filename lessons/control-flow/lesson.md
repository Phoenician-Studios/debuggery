> A **condition** is an expression that decides which code runs. A **loop** runs the same code repeatedly, for as long as a condition holds or once for each item in a collection.

Conditions and loops are simple to write, and many everyday bugs come from their edges, such as an empty list, a value that's exactly at the limit, or a 0 that's treated as if it were missing.

This program describes the weather. JavaScript tries the conditions from top to bottom, runs the first block whose condition holds, and skips the rest:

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

The last lines use the **conditional operator**, `condition ? a : b`, which picks one of two values. It suits a short choice like this one, and for anything longer, an `if` is easier to read.

`&&` means "and", `||` means "or", and `!` means "not". `&&` and `||` stop as soon as the answer is known, so in `user && user.name`, the second part is only reached if there is a user.

## Truthy and falsy

A condition doesn't have to be `true` or `false`, because JavaScript converts whatever you give it. A few values, such as `0`, `''`, `null` and `undefined`, count as false and are called **falsy**. All others are **truthy**. The complete list is in the lesson on [converting values](/#/lessons/conversions).

A mail program shows the number of unread messages, or an explanation if it couldn't load that number. Today, there are 0:

```ts
const unread: number | undefined = 0;
console.log(unread ? `${unread} unread` : 'We could not load this');
console.log(unread !== undefined ? `${unread} unread` : 'We could not load this');
```

```output
We could not load this
0 unread
```

The first condition has a bug that's easy to write. 0 is a good answer, and the condition treats it as a missing one. Say what you mean, as the second condition does.

When you compare two values, use `===`. The older `==` converts one side first, and the results are often surprising.

## Three loops

The first loop in this example prints every tree. The second one also needs the position, and skips one tree. The third one works out how many days a stock of 20 lasts, if 6 are used every day:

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

- **`for...of`** goes through the items, and is the one to start with. If you need the position as well, use `entries()`.
- **`for (let i = 0; i < n; i++)`** counts. Use it when you need to skip items or go backwards.
- **`while`** is for when you can't know beforehand how often it will run. Check that something inside it brings the end closer, or it never stops.

`break` leaves the loop, and `continue` skips to the next round.

`for...in` looks almost the same as `for...of`, and goes through the names of an object's properties instead. On an array, it gives you the positions, and as strings: `'0'`, `'1'`, `'2'`.

## Changing an array while you loop over it

When you remove an item, all of the later ones move forward by one place, and the loop moves on as if nothing had happened. It therefore skips the item after the one that you removed. This program should remove every score below 5, first inside a loop and then with `filter`:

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

The loop left a 4 behind, and JavaScript didn't report anything. `filter` leaves the original alone and returns a new array with the items to keep, so there's nothing to skip.

## switch

A `switch` compares one value with a list of possibilities. This one looks up the opening hours of a library:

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

Without a `return` or a `break`, the code continues into the next case, which is called **fall-through**. That's useful for the two weekend days here, and a bug almost everywhere else.
