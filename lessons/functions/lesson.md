> A **function** is a block of code that takes values called **parameters** and returns a value. In JavaScript a function is also a value itself, so you can store it in a variable or pass it to another function.

```ts
function withTip(bill: number, percent = 10): number {
  return bill + (bill * percent) / 100;
}

console.log(withTip(40, 15));
console.log(withTip(40));
```

```output
46
44
```

`percent = 10` is a default, used when the caller leaves it out. The names in the declaration are parameters, and the values you pass are arguments. A function without a `return` gives back `undefined`.

Three dots before the last parameter collect any number of arguments in an array.

```ts
function order(table: number, ...dishes: string[]) {
  return `Table ${table}: ${dishes.join(' and ')}`;
}

console.log(order(4, 'soup', 'bread'));
```

```output
Table 4: soup and bread
```

## Arrow functions

An arrow function is a shorter way to write one. If its body is a single expression, that's what it returns.

```ts
const double = (n: number) => n * 2;
const label = (n: number) => ({ text: `#${n}` });

console.log(double(4), label(7));
```

```output
8 { text: '#7' }
```

To return an object, put it in parentheses. Without them, `{` starts a block of code and you get `undefined`.

There are two differences that matter. A function declared with `function` can be called above the line it's written on, which is called hoisting. An arrow function in a `const` can't. And an arrow function has no [`this`](/#/lessons/this) of its own.

## Passing a function to a function

A function you hand to another one is called a callback. A function that takes or returns one is a higher-order function. `map` and `filter` are two you know.

```ts
function repeat(times: number, action: (round: number) => void) {
  for (let round = 1; round <= times; round++) action(round);
}

repeat(2, (round) => console.log(`Round ${round}`));

const shout = (text: string) => text.toUpperCase();
console.log(['oak', 'ash'].map(shout));
```

```output
Round 1
Round 2
[ 'OAK', 'ASH' ]
```

Pass `shout`, not `shout()`. With the parentheses you call it yourself, and pass on what it returned.

`map` calls your function with three arguments: the item, its position and the whole array. If your function has a second parameter, it gets the position.

```ts
function shout(word: string, marks = 3): string {
  return word.toUpperCase() + '!'.repeat(marks);
}

console.log(['stop', 'look', 'listen'].map(shout));
console.log(['stop', 'look', 'listen'].map((word) => shout(word)));
```

```output
[ 'STOP', 'LOOK!', 'LISTEN!!' ]
[ 'STOP!!!', 'LOOK!!!', 'LISTEN!!!' ]
```

The first line used 0, 1 and 2 as the number of marks. TypeScript didn't object, because a position is a number too. Pass a function of someone else's directly only if you know all its parameters. Otherwise, wrap it in an arrow function that passes on what you mean.

## What a function can change

Arguments are passed by value, so the function gets a copy. For an array or an object, what's copied is the reference, and it leads to the same object. So a function can change an object you gave it, but it can't make your variable point to another one.

```ts
function change(count: number, names: string[]) {
  count = 99;
  names.push('Bo');
  names = ['Cy'];
}

const count = 1;
const names = ['Ana'];
change(count, names);
console.log(count, names);
```

```output
1 [ 'Ana', 'Bo' ]
```

A caller seldom expects their array to change. Return a new one instead, unless changing it is the whole point of the function. A function that only uses its parameters, and changes nothing outside itself, is called a pure function. It's the easiest kind to test.
