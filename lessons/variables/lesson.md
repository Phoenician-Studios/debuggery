> A **variable** is a name for a value. `const` makes one that can't be given another value, and `let` makes one that can. In TypeScript a variable also has a **type**, which is checked before the code runs.

```ts
const city: string = 'Lisbon';
let seats = 40; // TypeScript works out that this is a number
seats = seats + 10;
// seats = 'fifty'; is refused: a string isn't a number

const isOpen = true;
if (isOpen) console.log(`${city} has ${seats} seats`);
```

```output
Lisbon has 50 seats
```

You rarely have to write the type. TypeScript works it out from the value, which is called type inference. Write types on the parameters of functions, where there's no value to look at.

Use `const` unless the variable has to change. You'll see `var` in old code. It belongs to the whole function and ignores the block it's written in, so don't use it in new code. `let` and `const` are **block scoped**, and using one above the line that declares it throws a `ReferenceError`. That stretch of code is called the **temporal dead zone**.

## The types

A value is either a primitive or an object. Primitives are `string`, `number`, `boolean`, `undefined`, `null`, `bigint` and `symbol`. Everything else is an object, arrays and functions included.

```ts
console.log(typeof 'oak', typeof 4.5, typeof true, typeof undefined);
console.log(typeof { tree: 'oak' }, typeof ['oak'], typeof console.log);

console.log(7 / 2, Math.trunc(7 / 2));
console.log(0.1 + 0.2);
console.log(Number.MAX_SAFE_INTEGER);
```

```output
string number boolean undefined
object object function
3.5 3
0.30000000000000004
9007199254740991
```

There's one type for all ordinary numbers, whole or not. It stores most fractions only roughly, and whole numbers exactly up to about 9 quadrillion. `bigint` is for whole numbers beyond that.

## undefined and null

`undefined` means that nothing was ever set. `null` is a value that people use to say "nothing" on purpose. `??` gives you something else when a value is either of the two.

```ts
const settings: { theme?: string; volume: number | null } = { volume: 0 };

console.log(settings.theme);
console.log(settings.theme ?? 'dark');
console.log(settings.volume ?? 50, settings.volume || 50);
```

```output
undefined
dark
0 50
```

`||` also replaces 0 and the empty string, which is a common bug with settings like this one.

## const doesn't freeze an object

`const` stops you from giving the variable another value. The object it leads to can still change.

```ts
const trees = ['oak'];
trees.push('ash');
console.log(trees);
```

```output
[ 'oak', 'ash' ]
```

## Types are gone when the code runs

TypeScript checks the types and then removes them. What runs is JavaScript, and it doesn't check anything. So data from outside, such as an answer from a server, can be something else than its type says.

```ts
const answer = JSON.parse('{ "age": "41" }') as { age: number };
console.log(answer.age + 1);
```

```output
411
```

`as` told TypeScript to believe us, and we were wrong. For data you haven't checked, use the type `unknown`, which won't let you do anything until you've looked at what it is. The type `any` turns the checks off. [Type narrowing](/#/lessons/narrowing) shows how to do that check.
