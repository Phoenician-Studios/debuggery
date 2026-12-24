> A **regular expression**, or regex, is a pattern that describes a set of strings. You use one to check whether a text has a certain shape, to find parts of it, or to replace them.

In JavaScript you write the pattern between slashes. These pieces cover most of what you'll read and write:

| Piece   | Matches                                    |
| ------- | ------------------------------------------ |
| `\d`    | A digit                                    |
| `\w`    | A letter without an accent, a digit or `_` |
| `\s`    | A space, a tab or a line break             |
| `[abc]` | One of these characters                    |
| `[^,]`  | Any character except these                 |
| `+`     | One or more of what's before it            |
| `*`     | Zero or more                               |
| `?`     | Zero or one                                |
| `{2,4}` | Between two and four                       |
| `^` `$` | The start and the end                      |
| `( )`   | A **group**: a part you want to get out    |
| `a\|b`  | Either one                                 |

```ts
const seat = /^\d{1,2}[A-F]$/;
console.log(seat.test('12A'), seat.test('12A extra'));

const time = /(?<hours>\d+):(?<minutes>\d\d)/;
const match = time.exec('The bus leaves at 9:45.');
console.log(match?.groups?.['hours'], match?.groups?.['minutes']);

console.log('red, green;blue'.split(/[,;]\s*/));
```

```output
true false
9 45
[ 'red', 'green', 'blue' ]
```

Without `^` and `$`, the first pattern would accept `12A extra`, because `test` only asks whether the pattern occurs somewhere. Forgetting them is the most common mistake when a regex checks input.

`exec` gives `null` when nothing matches. A group with `?<name>` can be read by its name.

## Greedy and lazy

`+` and `*` take as much as they can, which is called **greedy**. A `?` behind them makes them **lazy**, so they take as little as they can.

```ts
const line = 'He said "yes" and then "no".';
console.log(line.match(/".+"/)?.[0]);
console.log(line.match(/".+?"/)?.[0]);
console.log(line.match(/"[^"]+"/)?.[0]);
```

```output
"yes" and then "no"
"yes"
"yes"
```

The last one says what's meant, a quote followed by anything that isn't one, and it doesn't need the lazy version.

## Flags

Letters after the second slash change how the pattern is used. `i` ignores capitals, and `g` means global: find every match and not only the first.

A regex with `g` has a memory. `test` and `exec` store the position after the match in its `lastIndex` property, and the next call starts looking there.

```ts
const vowel = /[aeiou]/g;
console.log(vowel.test('ox'), vowel.lastIndex);
console.log(vowel.test('ox'), vowel.lastIndex);

console.log('banana'.replaceAll(/a/g, 'o'));
console.log([...'9:45 and 10:30'.matchAll(/\d+:\d+/g)].map((match) => match[0]));
```

```output
true 1
false 0
bonono
[ '9:45', '10:30' ]
```

The same question got two answers, because the second search began after the `o`. When it finds nothing, `lastIndex` goes back to 0. So leave `g` out when you only want a yes or no. Use it with `matchAll` and `replaceAll`, which need it and don't leave a position behind.

## Text from a user

A user's search text can contain characters that mean something in a pattern. `new RegExp('c++')` throws an error, for example. Use `RegExp.escape(text)` to make them ordinary characters, or `includes` if you only want to know whether the text is there.

Some patterns also get extremely slow. With `^(\w+\s?)+$`, a text that almost matches can be divided in a huge number of ways, and the engine tries them all. This is called **catastrophic backtracking**. When a stranger sends such a text on purpose, it's a **ReDoS** attack. The usual cause is a repetition inside another repetition. Limit the length of the input, and avoid patterns like that.

## When not to use one

HTML, JSON and email addresses have more rules than a regex can hold, or than anyone wants to read. Use a parser for the first two. For an address, check that there's an `@` in it, and send a message to see if it arrives.

## Explain it

Answer out loud before you open the points: **why can the same `test` call return `true` and then `false`?**

<details>
<summary>What a good answer covers</summary>

- The regex has the `g` flag (or `y`), and the same object is used for both calls.
- After a match, it stores the position in `lastIndex`, and the next search starts there.
- When nothing is found, `lastIndex` goes back to 0, so the results alternate.
- The fix is to drop the flag. `test` doesn't need it.

</details>
