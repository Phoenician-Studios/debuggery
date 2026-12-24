> A **string** is a sequence of characters. In JavaScript it's a primitive value, and it's **immutable**: no method changes it. Methods that seem to, such as `toUpperCase`, return a new string.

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

The first `trim` did its work, and nobody kept the result. Text between backticks is a template literal. `${...}` puts a value in it, and it can go over several lines.

## The methods you'll use most

```ts
const line = 'oak,birch,ash';

console.log(line.length, line[0], line.at(-1));
console.log(line.slice(4, 9));
console.log(line.includes('ash'), line.indexOf('ash'));
console.log(line.replaceAll(',', ' and '));

const trees = line.split(',');
console.log(trees);
console.log(trees.join(' / '));
console.log('7'.padStart(3, '0'));
```

```output
13 o h
birch
true 10
oak and birch and ash
[ 'oak', 'birch', 'ash' ]
oak / birch / ash
007
```

Positions start at 0. `slice(4, 9)` starts at position 4 and stops before 9. `replace` with a string changes only the first match, so use `replaceAll` for all of them.

## Comparing

`===` compares strings by their characters, so two strings with the same text are equal. `<` and `>` compare them by character code, where every capital comes before every small letter. To sort names for people, use `localeCompare`.

```ts
console.log('oak' === ['o', 'a', 'k'].join(''));
console.log('Zoe' < 'ana');
console.log(['Zoe', 'ana', 'Émile'].sort());
console.log(['Zoe', 'ana', 'Émile'].sort((a, b) => a.localeCompare(b, 'en')));
```

```output
true
true
[ 'Zoe', 'ana', 'Émile' ]
[ 'ana', 'Émile', 'Zoe' ]
```

## Text and numbers

`+` joins when one side is a string. Other arithmetic turns the string into a number. Text from a form is always a string, so convert it first.

```ts
const typed: string = '5';
console.log(typed + 1);
console.log(Number(typed) + 1);
console.log(Number('five'), Number(''));
```

```output
51
6
NaN 0
```

`NaN` means "not a number". It isn't equal to anything, itself included, so check with `Number.isNaN`. An empty string becomes 0, which is rarely what you want for an empty box.

## Building a long string

For a few pieces, use a template literal. For many, collect them in an array and `join` them, which also puts the separators in the right places.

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

## Length isn't always the number of characters

`length` counts UTF-16 code units, which are 16 bits each. Most emoji take two or more.

```ts
const message = 'hi👍';
console.log(message.length, [...message].length);
```

```output
4 3
```

Cutting a string at a fixed length can therefore cut an emoji in half. The spread operator, `...`, takes a string apart into code points, which keeps this emoji whole. Some emoji, such as families and flags, are made of several code points. `Intl.Segmenter` splits a string into what people see as characters.
