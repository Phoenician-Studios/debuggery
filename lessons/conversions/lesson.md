> **Type conversion** turns a value of one type into another, such as the string `'42'` into the number 42. When you ask for it, it's **explicit**. When JavaScript does it on its own, it's **implicit**, and that's called **coercion**.

You need conversions because everything that comes from outside is text: what people type into a form, the address of a page, a line in a file.

## On purpose

```ts
for (const text of ['42', ' 42 ', '4.5', '12px', '']) {
  console.log(`"${text}"`, Number(text), parseInt(text, 10));
}
console.log(Number(null), Number(undefined), Number(true));
```

```output
"42" 42 42
" 42 " 42 42
"4.5" 4.5 4
"12px" NaN 12
"" 0 NaN
0 NaN 1
```

`Number` wants the whole text to be a number, and gives `NaN`, "not a number", if it isn't. There's one trap: an empty text becomes 0. `parseInt` reads digits from the start and stops at the first thing it can't use, so `12px` is 12. It also drops everything after the point.

Use `Number` when the text should be a number and nothing else, and check the result with `Number.isNaN`. Use `parseInt` when you expect something after the number, such as a unit. Its second argument is the base, and 10 means ordinary decimal numbers.

For the other directions there's `String(value)` and `Boolean(value)`.

In TypeScript, `value as number` converts nothing. It only tells the compiler what to believe, and it's gone when the program runs.

## Without asking

When an operator gets a type it can't work with, JavaScript converts the value first. TypeScript refuses most of these, but it can't see what's inside data of type `any`, such as the result of `JSON.parse`.

```ts
const typed = JSON.parse('"5"'); // The string '5', of type any.

console.log(typed + 1);
console.log(typed - 1);
console.log(typed * typed);
console.log(typed > 10, typed > '10');
```

```output
51
4
25
false true
```

`+` also means "join text", and that wins as soon as one side is a string. The other arithmetic operators only work with numbers, so they convert. `<` and `>` convert to numbers unless both sides are strings. Two strings are compared character by character, and `'5'` comes after `'1'`.

Other languages chose differently. Python refuses `'5' + 1` with a `TypeError`. Java joins them as text, like JavaScript, and refuses `"5" - 1`.

## Truthy and falsy

An `if` needs a boolean, so it converts whatever it gets. A value that becomes `false` is called **falsy**, and any other value is **truthy**.

```ts
const values = [0, '', null, undefined, NaN, false, '0', 'false', [], {}];
console.log(
  'falsy: ',
  values.filter((value) => !value),
);
console.log(
  'truthy:',
  values.filter((value) => value),
);
```

```output
falsy:  [ 0, '', null, undefined, NaN, false ]
truthy: [ '0', 'false', [], {} ]
```

The falsy ones are `false`, `0`, `-0`, `0n`, an empty string, `null`, `undefined` and `NaN`. Everything else is truthy, an empty array and the text `'false'` included. (Browsers have one odd exception, `document.all`, which you'll never need.)

So `if (count)` doesn't ask "is there a count?". It also turns down a count of 0. When 0 or an empty text is a real answer, say what you mean: `if (count !== undefined)`.

## == and ===

`===` is **strict equality**: values of different types are never equal. `==` is **loose equality**: it converts first, by rules that few people know by heart.

```ts
const pairs: [any, any][] = [
  [5, '5'],
  [0, ''],
  [null, undefined],
  [null, 0],
  [NaN, NaN],
];
for (const [a, b] of pairs) console.log([a, b], a == b, a === b);
```

```output
[ 5, '5' ] true false
[ 0, '' ] true false
[ null, undefined ] true false
[ null, 0 ] false false
[ NaN, NaN ] false false
```

Use `===`. The one place where many teams allow `==` is `value == null`, because it's true for exactly two values, `null` and `undefined`. `NaN` isn't equal to anything, itself included, which is why `Number.isNaN` exists.

## Explain it

Answer out loud before you open the points: **what is type coercion, and what's the difference between == and ===?**

<details>
<summary>What a good answer covers</summary>

- Coercion is a conversion that the language does by itself, when an operator gets a type it can't use.
- `+` with a string joins text. The other arithmetic operators convert to numbers.
- `===` compares without converting. `==` converts first, so `0 == ''` is true.
- An `if` converts to a boolean. `0`, an empty string, `null`, `undefined` and `NaN` are falsy. An empty array is truthy.
- Convert explicitly where data comes in, and check the result, so nothing has to be coerced later.

</details>
