> A **function** is a block of code that takes values called **parameters** and returns a value. In JavaScript a function is also a value itself, so you can store it in a variable or pass it to another function.

You use functions as values from your first day with JavaScript, often without noticing. Whenever you tell a button what to do on a click, or tell `map` how to change each item, you hand one function to another. Much of this lesson is about what can go wrong when you do.

First an ordinary one. It adds a tip to the bill in a restaurant, with all amounts in cents:

```ts
function withTip(bill: number, percent = 10): number {
  return bill + (bill * percent) / 100;
}

console.log(withTip(4000, 15));
console.log(withTip(4000));
```

```output
4600
4400
```

The names in the declaration, `bill` and `percent`, are the parameters, and the values that you pass are the **arguments**. `percent = 10` is a default, which is used when the caller leaves the argument out. A function without a `return` gives back `undefined`.

Three dots before the last parameter collect any number of arguments in an array. Here, a table in a restaurant can order as many dishes as it likes:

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

An **arrow function** is a shorter way to write a function. If its body is a single expression, that's what it returns:

```ts
const double = (n: number) => n * 2;
const label = (n: number) => ({ text: `#${n}` });

console.log(double(4), label(7));
```

```output
8 { text: '#7' }
```

`label` returns an object, and the parentheses around it are necessary. Without them, JavaScript takes the `{` for the start of a block of code, and the function returns `undefined`.

There are two differences between the kinds that matter in practice:

- **Hoisting.** You can call a function declared with `function` above the line that it's written on. An arrow function in a `const` doesn't exist until that line has run.
- **`this`.** An arrow function has no [`this`](/#/lessons/this) of its own, which makes it the better choice for callbacks.

## Passing a function to a function

A function that you hand to another one is called a **callback**, and a function that takes or returns one is a **higher-order function**. In this example, `repeat` calls whatever it's given a number of times, and `map` calls `shout` for each word:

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

Pass `shout`, not `shout()`. With the parentheses, you call the function yourself, and pass on what it returned.

You also have to know which arguments your function will get. `map` calls it with three: the item, its position and the whole array. If your function has a second parameter, it receives the position, whether it makes sense there or not:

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

The first line used the positions 0, 1 and 2 as the number of exclamation marks. TypeScript didn't object, because a position is a number too. Pass somebody else's function directly only if you know all of its parameters. Otherwise, wrap it in an arrow function that passes on what you mean, as the second line does.

## What a function can change

A function receives a copy of each argument. For a number, that's a copy of the number. For an array or an object, it's a copy of the [reference](/#/lessons/references), which leads to the same object. So a function can change an object that you gave it, but it can't make your variable refer to another one. This one tries three changes:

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

The caller still has 1, because `count = 99` changed only the function's own copy. Bo was added to the array that both sides share. Cy went into a new array that only the function knew about.

A caller seldom expects their array to change, so return a new one instead, unless changing it is the whole point of the function. A function that only uses its parameters, and changes nothing outside itself, is called a **pure function**. It's the easiest kind to test, because the same arguments always give the same result.
