## immutable

```ts
let name = '  Mill Lane ';
name.trim();
console.log(`[${name}]`);

name = name.trim();
console.log(`[${name}]`);
```

```output
[  Mill Lane ]
[Mill Lane]
```

## operations

```ts
const line = 'oak,birch,ash';

console.log(line.length, line[0], line.at(-1));
console.log(line.slice(4, 9));
console.log(line.includes('ash'), line.indexOf('ash'));
console.log(line.replaceAll(',', ' and '));

const trees = line.split(',');
console.log(trees);
console.log(trees.join(' / '));
```

```output
13 o h
birch
true 10
oak and birch and ash
[ 'oak', 'birch', 'ash' ]
oak / birch / ash
```

If you pass a string to `replace`, only the first match changes. That often isn't what you want, so use `replaceAll`.

## formatting

```ts
const tree = 'birch';
const height = 14.257;
const seeds = 1234567;

console.log(`The ${tree} is ${height.toFixed(1)} m tall`);
console.log(`It dropped ${seeds.toLocaleString('en-US')} seeds`);
console.log(`Bed ${String(7).padStart(3, '0')}`);
```

```output
The birch is 14.3 m tall
It dropped 1,234,567 seeds
Bed 007
```

Text between backticks is a **template literal**. You can put any expression between `${` and `}`, and the text can go over several lines. `toLocaleString` writes a number the way people in a country expect, and `padStart` fills a string up to a fixed length.

## comparing

```ts
const answer: string = 'OAK';

console.log(answer === 'oak');
console.log(answer.toLowerCase() === 'oak');
```

```output
false
true
```

A string is a primitive value in JavaScript, so `===` compares the characters. For text in other languages, `toLowerCase` isn't always enough. `localeCompare` with the option `sensitivity: 'accent'` ignores uppercase and lowercase, and returns 0 if the strings are equal.

## sorting

```ts
const names = ['Zoe', 'ana', 'Émile'];

console.log(names.toSorted());
console.log(names.toSorted((a, b) => a.localeCompare(b, 'en')));
```

```output
[ 'Zoe', 'ana', 'Émile' ]
[ 'ana', 'Émile', 'Zoe' ]
```

`localeCompare` compares two strings by the rules of a language, which is English here.

## converting

```ts
console.log(Number('41') + 1);
console.log(Number('forty'), Number(''));
```

```output
42
NaN 0
```

`NaN` means "not a number", and it's what you get for text that can't be converted. No error is thrown, so the `NaN` spreads through every calculation that uses it. It isn't equal to anything, including itself, so check for it with `Number.isNaN`.

An empty string becomes 0, which is rarely right for a field that somebody left empty. The lesson on [converting values](/lessons/conversions) covers the other cases.

## building

```ts
const steps: string[] = [];
for (let step = 1; step <= 5; step++) {
  steps.push(`step ${step}`);
}
console.log(steps.join(', '));
```

```output
step 1, step 2, step 3, step 4, step 5
```

`join` also puts the separators in the right places, without an extra one at the end. JavaScript engines avoid many of the copies that `+=` would need, so a short loop with `+=` is fine too.

## length

```ts
const message = 'hi👍';
const flag = '🇵🇹';

console.log(message.length, [...message].length);
console.log(flag.length, [...flag].length);
```

```output
4 3
4 2
```

`length` counts UTF-16 code units, which are 16 bits each. A letter takes one of them, and most emoji take two or more. The spread operator, `...`, takes a string apart into code points, which keeps the thumb whole. The flag still consists of two code points.

To split a string into what people see as characters, use `Intl.Segmenter`.

## explaining

<details>
<summary>What a good answer covers</summary>

- No method changes a string. `toUpperCase` and the others return a new one, so you have to store the result.
- You can share a string freely, because its text never changes.
- Adding to a string in a loop can copy all of the text so far on every round, which is O(n²) work.
- Collecting the pieces in an array and calling `join` once is O(n).

</details>
