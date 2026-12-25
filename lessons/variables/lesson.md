> A **variable** is a name for a value. `const` declares one that can't be given another value, and `let` declares one that can. In TypeScript, a variable also has a **type**, which is checked before the code runs.

The type is what TypeScript adds to JavaScript. If a function expects a number and somebody passes text, plain JavaScript runs anyway and calculates something strange. TypeScript points at the line while you're typing it.

A theater counts its seats, and adds ten more. The city can't change and the number of seats can, so one is a `const` and the other is declared with `let`:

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

You rarely have to write the type yourself, because TypeScript works it out from the value, which is called **type inference**. Write types on the parameters of functions, where there's no value to look at.

Use `const` unless the variable has to change. A reader who sees it knows that they don't have to look for a line that changes it. In old code, you'll also see `var`. It belongs to the whole function and ignores the block that it's written in, so don't use it in new code.

`let` and `const` are **block scoped**, which means that they exist only between the braces around them. If you use one above the line that declares it, you get a `ReferenceError`. That stretch of code is called the **temporal dead zone**.

## The types

A value is either a primitive or an object. The primitives are `string`, `number`, `boolean`, `undefined`, `null`, `bigint` and `symbol`. Everything else is an object, including arrays and functions. `typeof` tells you what you have:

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

JavaScript has a single type for all ordinary numbers, whole or not. That's convenient, and it has limits. Most fractions are stored only approximately, which is why `0.1 + 0.2` isn't exactly 0.3, so count money in whole cents. Whole numbers are exact up to about 9 quadrillion. For larger ones, there's `bigint`.

## undefined and null

JavaScript has two ways to say "nothing". `undefined` means that a value was never set. `null` is a value that people use to say "nothing" on purpose. `??` gives you a default when a value is either of the two.

Here, a music player reads its settings. No theme has been chosen yet, and the volume has been turned down to 0:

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

Look at the last line. `||` replaced the 0 with 50, because it replaces every value that counts as false, such as 0 or an empty string. Somebody who muted the player would get it back at half volume. Use `??` for defaults.

## const doesn't freeze an object

`const` stops you from giving the variable another value. The object that it refers to can still change, so you can add to an array that's in a `const`:

```ts
const trees = ['oak'];
trees.push('ash');
console.log(trees);
```

```output
[ 'oak', 'ash' ]
```

The lesson on [references](/#/lessons/references) explains why.

## Types are gone when the code runs

TypeScript checks the types and then removes them. What runs is JavaScript, and it doesn't check anything. So data from outside, such as an answer from a server, can be something other than its type says. In this example, the server sent an age as text:

```ts
const answer = JSON.parse('{ "age": "41" }') as { age: number };
console.log(answer.age + 1);
```

```output
411
```

`as` told TypeScript to believe us, and we were wrong, so `+` joined two pieces of text. For data that you haven't checked, use the type `unknown`. It doesn't let you do anything with a value until you've found out what it is, and [type narrowing](/#/lessons/narrowing) shows how to do that. Avoid the type `any`, because it turns the checks off.
