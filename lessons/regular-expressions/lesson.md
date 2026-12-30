> A **regular expression**, or regex, is a pattern that describes a set of strings. You use one to check whether a string has a certain shape, to find parts of it, or to replace them.

A regex can replace twenty lines of code that search through a string character by character. The same shortness makes it easy to get wrong, because a pattern that accepts too much looks almost exactly like one that's right. So learn a few pieces well, and test every pattern with strings that it should reject.

In JavaScript, you write the pattern between slashes. These pieces cover most of what you'll read and write:

| Piece   | Matches                                         |
| ------- | ----------------------------------------------- |
| `\d`    | A digit                                         |
| `\w`    | A letter without an accent, a digit or `_`      |
| `\s`    | A space, a tab or a line break                  |
| `[abc]` | One of these characters                         |
| `[^,]`  | Any character except these                      |
| `+`     | One or more of what's before it                 |
| `*`     | Zero or more                                    |
| `?`     | Zero or one                                     |
| `{2,4}` | Between two and four                            |
| `^` `$` | The start and the end                           |
| `( )`   | A **capture group**: a part you want to get out |
| `a\|b`  | Either one                                      |

This example checks the number of an airplane seat, finds a time in a sentence, and splits a list of colors:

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

The first pattern needs `^` and `$`. `test` only asks whether the pattern occurs somewhere in the string, so without them it would accept `12A extra`. Whenever a regex checks input, make sure that it covers the whole string.

`exec` returns the match, or `null` if there isn't one. A group that starts with `?<name>` is a named capture group, which can be read by its name.

## Greedy and lazy

`+` and `*` take as much text as they can, which is called **greedy**. A `?` after them makes them **lazy**, so they take as little as they can. The difference shows when a line contains two quotes, and you want the first:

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

The greedy version ran on to the last quotation mark of the line. The third pattern says precisely what's meant, a quotation mark followed by anything that isn't one, and then it doesn't matter which kind you use.

## Flags

Letters after the second slash change how the pattern is used. `i` ignores the difference between uppercase and lowercase letters. `g` means global: find every match instead of only the first.

A regex with `g` has a memory. `test` and `exec` store the index after the match in its `lastIndex` property, and the next call starts searching there:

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

The same question got two different answers. The first call found the `o` and stored index 1, so the second search began after it and found nothing. That sets `lastIndex` back to 0, and a third call would return `true` again.

So leave `g` out when you only want a yes or no. Use it with `matchAll` and `replaceAll`, which need it and don't leave an index behind.

## Text from a user

A search term can contain characters that mean something in a pattern. `new RegExp('c++')`, for example, throws an error. Use `RegExp.escape(text)` to turn them into ordinary characters, or `includes` if you only want to know whether the text is there.

Some patterns also become extremely slow. With `^(\w+\s?)+$`, a string that almost matches can be divided into words in a huge number of ways, and the engine tries them all. This is called **catastrophic backtracking**. If a stranger sends such a string on purpose to block your server, it's a **ReDoS** attack. The usual cause is a repetition inside another repetition, so avoid that in your patterns, and limit the length of the input.

## When not to use one

HTML and JSON have more rules than a regex can hold, so use a parser for them. The rules for email addresses are also longer than anybody wants to read in a pattern. Check that there's an `@`, and send a message to find out whether it arrives.

## Explain it

Answer out loud before you open the points: **why can the same `test` call return `true` and then `false`?**

<details>
<summary>What a good answer covers</summary>

- The regex has the `g` flag (or `y`), and the same object is used for both calls.
- After a match, it stores the index after it in `lastIndex`, and the next search starts there.
- When nothing is found, `lastIndex` goes back to 0, so the results alternate.
- The fix is to drop the flag. `test` doesn't need it.

</details>
