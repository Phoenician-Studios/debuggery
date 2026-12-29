> **Type conversion** is the creation of a value of one type from a value of another, such as the number 42 from the string `'42'`. When you ask for it, it's **explicit**. When JavaScript does it on its own, it's **implicit**, and that's called **coercion**.

You can't avoid conversions, because everything that comes from outside is text: what people type into a form, the parameters in a URL, a line in a file. If you don't convert that text yourself, JavaScript does it for you sooner or later, and it never asks whether the result makes sense.

## Convert on purpose

There are two common ways to convert text to a number, and they disagree about text that isn't quite a number:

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

`Number` wants the whole string to be a number, and returns `NaN`, "not a number", if it isn't. Be careful with an empty string, though, because it becomes 0. `parseInt` reads digits from the start and stops at the first character that it can't use, so `12px` is 12. It also drops everything after the decimal point.

Use `Number` when the text should be a number and nothing else, and check the result with `Number.isNaN`. Use `parseInt` when you expect something after the number, such as a unit. Its second argument is the base, also called the radix, and 10 stands for ordinary decimal numbers.

For the other directions, there's `String(value)` and `Boolean(value)`.

In TypeScript, `value as number` is a type assertion, and it converts nothing. It only tells the compiler what to believe, and it's gone when the program runs.

## Coercion in arithmetic

When an operator gets a type that it can't work with, JavaScript converts the value first. TypeScript refuses most of these cases, but it can't see what's inside data of type `any`, such as the result of `JSON.parse`. Here, a server sent the number 5 as text:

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

`+` has two meanings, adding numbers and concatenating strings, and concatenation wins as soon as one side is a string. The other arithmetic operators only work with numbers, so they convert the string.

`<` and `>` convert to numbers unless both sides are strings. That's why the two results on the last line differ. Two strings are compared character by character, and `'5'` comes after `'1'`.

Other languages chose differently. Python refuses `'5' + 1` with a `TypeError`. Java concatenates them, like JavaScript, and refuses `"5" - 1`.

## Coercion in conditions

An `if` needs a boolean, so it converts whatever it gets. A value that becomes `false` is called **falsy**, and any other value is **truthy**. This example sorts some values into the two groups:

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

Look at the empty array and the string `'false'`. An object is always truthy, and an array is one. A string is only falsy when it's empty, whatever it says. The complete list of falsy values is `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` and `NaN`. (Browsers have one odd exception, `document.all`, which you'll never need.)

So `if (count)` doesn't ask whether there is a count, because it also turns down a count of 0. When 0 or an empty string is a real answer, say what you mean: `if (count !== undefined)`.

## == and ===

`===` is called **strict equality**. It never converts, so values of different types are never equal. `==` is **loose equality**, which converts first, by rules that few people know by heart. Each line shows a pair, then the answer of `==`, and then the answer of `===`:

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

`0 == ''` is true, and `null == 0` is false. Nobody wants to have such rules in mind while reading a condition, so use `===`.

There's one place where many teams allow `==`. `value == null` is true for exactly two values, `null` and `undefined`, so it's a short way to check for both. `NaN` isn't equal to anything, itself included, which is why `Number.isNaN` exists.

The best protection is to convert data at the point where it comes in, and to check the result there. The rest of your code then never sees the wrong type.

## Explain it

Answer out loud before you open the points: **what is type coercion, and what's the difference between == and ===?**

<details>
<summary>What a good answer covers</summary>

- Coercion is a conversion that the language does by itself, when an operator gets a type it can't use.
- `+` with a string concatenates. The other arithmetic operators convert to numbers.
- `===` compares without converting. `==` converts first, so `0 == ''` is true.
- An `if` converts to a boolean. `0`, an empty string, `null`, `undefined` and `NaN` are falsy. An empty array is truthy.
- Convert explicitly where data comes in, and check the result, so nothing has to be coerced later.

</details>
