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

`const` declares a variable that can't be reassigned, and `let` declares one that can. You rarely have to write the type yourself, because TypeScript works it out from the value, which is called **type inference**. Write types on the parameters of a function, where there's no value to look at.

Both are **block scoped**, which means that the variable exists only between the braces around it. In older code you'll also see `var`, which ignores blocks and belongs to the whole function. Avoid it in new code.

## reassigning

```ts
const trees = ['oak'];
// trees = ['elm']; is refused

trees.push('ash');
console.log(trees);
```

```output
[ 'oak', 'ash' ]
```

Use `const` by default, and `let` only for a variable that has to change. When the contents shouldn't change either, give the variable the type `readonly string[]`, and the compiler refuses the call to `push`.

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

TypeScript checks the types before the code runs and then removes them, so nothing checks them while it runs. `as` told the compiler that `age` is a number. The compiler took our word for it, and `+` joined two pieces of text.

For data that comes from outside your program, use the type `unknown`, which makes you check a value before you use it. Avoid `any`, because it turns the checks off.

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

The type `number` covers whole numbers and fractions, so 7 / 2 is 3.5. Whole numbers are exact up to `Number.MAX_SAFE_INTEGER`, which is about 9 quadrillion. Beyond that they can be rounded without an error, so use `bigint`.

## missing

```ts
const contact: { name: string; phone?: string } = { name: 'Ana' };

console.log(contact.phone);
console.log(contact.phone ?? 'No phone number');
```

```output
undefined
No phone number
```

JavaScript has two of these values. `undefined` means that a value was never set, and `null` is one that people use to say "nothing" on purpose. `??` gives you a default for either of them. Don't use `||` for that, because it also replaces 0 and an empty string, which can be real values.

## explaining

<details>
<summary>What a good answer covers</summary>

- Declare it with `const`. The compiler refuses a second assignment, and so does JavaScript itself, with a `TypeError`.
- `const` protects the variable and not the value. You can still add to an array or change a property of an object.
- To protect the contents too, use a `readonly` type, which the compiler checks, or `Object.freeze`, which works while the code runs.

</details>
