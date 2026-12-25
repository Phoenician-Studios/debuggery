> A **string** is a sequence of characters. In JavaScript it's a primitive value, and it's **immutable**, which means that no method can change it. Methods that seem to, such as `toUpperCase`, return a new string.

It's easy to forget the second part, and the code then looks right and does nothing. This program removes the spaces around a street name that somebody typed into a form, and it takes two attempts:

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

The first call to `trim` returned a clean string, but nobody kept it. Whenever you call a method on a string, assign the result to a variable.

Text between backticks is a **template literal**. `${...}` puts a value into it, and it can go over several lines.

## The methods you'll use most

A line from a file with the names of three trees is enough to show them:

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

Positions start at 0. The arguments of `slice(4, 9)` are where it starts and where it stops, and the character at the second position isn't included. `replace` with a string changes only the first match, which often isn't what you want, so use `replaceAll`.

## Comparing and sorting

`===` compares strings by their characters, so two strings with the same text are equal. `<` and `>` go by the code of each character, and in that order, the capital letters from A to Z all come before the small ones. For a list that people read, use `localeCompare`, which knows the rules of the language:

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

In the plain sort, "Émile" came last, because the code of É is higher than that of any unaccented letter. Nobody would look for the name there.

## Text and numbers

Everything that people type into a form reaches your code as text, even if it looks like a number. `+` joins as soon as one side is a string, so convert the text first:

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

`NaN` means "not a number", and it's what you get for text that can't be converted. It isn't equal to anything, including itself, so check for it with `Number.isNaN`. An empty string becomes 0, which is rarely right for a box that somebody left empty. The lesson on [converting values](/#/lessons/conversions) covers the other cases.

## Building a long string

For a few pieces, use a template literal. For many, collect them in an array and `join` them. That also puts the separators in the right places, without an extra one at the end:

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

`length` counts UTF-16 code units, which are 16 bits each. A letter takes one of them, and most emoji take two or more:

```ts
const message = 'hi👍';
console.log(message.length, [...message].length);
```

```output
4 3
```

This matters when you limit the length of a text. If you cut a message at a fixed number of code units, you can cut an emoji in half, and the reader sees a broken character.

The spread operator, `...`, takes a string apart into code points, which keeps this emoji whole. Others, such as flags and families, consist of several code points. To split a string into what people see as characters, use `Intl.Segmenter`.
