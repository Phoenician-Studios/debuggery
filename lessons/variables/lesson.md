## creating

```ts
const city = 'Lisbon';
let seats = 40;
seats = seats + 10;

console.log(`The theater in ${city} has ${seats} seats`);
```

```output
The theater in Lisbon has 50 seats
```

`const` declares a variable that can't be reassigned, and `let` declares one that can. You rarely have to write the type, because TypeScript works it out from the value, which is called **type inference**. `seats` is a `number`, so assigning text is an error. Function parameters usually have no value to infer from, so write their types yourself.

Both are **block scoped**, so the variable doesn't exist outside the surrounding braces. From the start of the block until the declaration runs, the variable is in its **temporal dead zone**, and reading it there throws a `ReferenceError`.

Older code also uses `var`, which ignores blocks and is visible in the whole function. Avoid it in new code.

## types

```ts
const swimmer = 'Ana';
const laps = 40;
const lapMeters = 12.5;
const isFinished = true;

if (isFinished) console.log(`${swimmer} swam ${laps * lapMeters} meters`);
console.log(typeof swimmer, typeof laps, typeof lapMeters, typeof isFinished);
```

```output
Ana swam 500 meters
string number number boolean
```

Every value is either a **primitive** or an object. There are seven primitive types: `string`, `number`, `boolean`, `undefined`, `null`, `bigint` and `symbol`. Everything else is an object, including arrays and functions.

`typeof` tells you the type of a value while the program runs, with one well-known exception: `typeof null` is `'object'`. That's a mistake from the first version of JavaScript, and fixing it now would break existing websites.

## reassigning

```ts
const trees = ['oak'];
// trees = ['elm']; is an error

trees.push('ash');
console.log(trees);
```

```output
[ 'oak', 'ash' ]
```

Use `const` by default, and `let` only for a variable that has to change. `const` has no effect on the array itself. The lesson on [references](/lessons/references) explains why.

If the array shouldn't change either, declare it as `readonly string[]`, and the compiler rejects the call to `push`. `Object.freeze` does this while the program runs, but only for the array itself and not for objects inside it.

## checking

```ts
const form = JSON.parse('{ "age": "41" }') as { age: number };

console.log(form.age + 1);
console.log(Number(form.age) + 1);
```

```output
411
42
```

TypeScript is statically typed, but it removes the types when it compiles your code to JavaScript. Nothing checks them while the program runs, so data from outside, such as a form or a response from a server, can be something other than its type says.

Here, `as` told the compiler that `age` is a number, and the compiler doesn't verify that. The value was text, so `+` joined the two and printed 411.

Give data like this the type `unknown`, which you have to check before you can use the value. [Type narrowing](/lessons/narrowing) shows how to do that. Avoid `any`, because it turns type checking off.

## numbers

```ts
console.log(7 / 2, Math.trunc(7 / 2));
console.log(0.1 + 0.2);
console.log(Number.MAX_SAFE_INTEGER);
```

```output
3.5 3
0.30000000000000004
9007199254740991
```

The type `number` is used for integers and fractions alike, so 7 / 2 is 3.5. `Math.trunc` discards the fraction.

Integers are exact up to `Number.MAX_SAFE_INTEGER`, which is about 9 quadrillion. Past that they may be rounded without an error, so use `bigint` for larger ones. JavaScript has no decimal type, so store money in whole cents.

## missing

```ts
const ana: { name: string; phone?: string; unread: number } = { name: 'Ana', unread: 0 };

console.log(ana.phone);
console.log(ana.phone ?? 'No phone number');
console.log(ana.unread ?? 'unknown', ana.unread || 'unknown');
```

```output
undefined
No phone number
0 unknown
```

JavaScript has two values for this. `undefined` means that a value was never set, and `null` is one that developers use to say on purpose that there's nothing. TypeScript reports an error if you use a value that may be either of them without a check.

`??` is the nullish coalescing operator, which gives you a default for both. In older code you'll see `||` instead, which also replaces 0 and an empty string. That's why the last line turns Ana's 0 unread messages into "unknown".

## explaining

<details>
<summary>What a good answer covers</summary>

- Reassigning gives the variable another value. Mutating changes the object that the variable refers to.
- `const` prevents reassignment. You can still add to an array in a `const`, or change a property of an object.
- To prevent mutation, use a `readonly` type, which the compiler checks, or `Object.freeze`, which works while the program runs.
- `Object.freeze` doesn't go deeper than one level. An object inside a frozen one can still change.

</details>
