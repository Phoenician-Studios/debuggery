> **Combinatorics** is the branch of mathematics that counts in how many ways something can happen, without listing them all. Its basic rule is that you multiply: 3 themes and 2 layouts make 6 combinations.

You need it to find out whether trying everything is an option. How many combinations of settings would your tests have to cover? How long would a script take to guess a code? Can a program go through every possible route? These numbers grow so quickly that a guess can be wrong by a factor of a million, and calculating them takes one line.

## Independent choices

A settings page has 3 themes, 2 layouts and 4 languages, and it looks different when you're signed in. Somebody asks whether you've tested every combination. This lists them all, and then calculates how many there are:

```ts
const themes = ['light', 'dark', 'contrast'];
const layouts = ['wide', 'compact'];
const languages = ['en', 'fr', 'de', 'ja'];
const signedIn = [true, false];

const cases = themes.flatMap((theme) =>
  layouts.flatMap((layout) =>
    languages.flatMap((language) => signedIn.map((user) => ({ theme, layout, language, user }))),
  ),
);

console.log('Combinations in the list:', cases.length);
console.log('Calculated:', 3 * 2 * 4 * 2);
```

```output
Combinations in the list: 48
Calculated: 48
```

You can multiply because the choices don't affect each other. Every new setting multiplies the total again, so another one with 3 values turns 48 cases into 144. Most bugs don't need a certain value for every setting at once, though. In studies of real failures, most depended on a single value or on a pair of them. With **pairwise testing**, you pick a small set of cases in which every pair of values appears at least once.

## Codes and passwords

A code is the same choice made several times. With 36 letters and digits and 6 characters, there are 36 × 36 × 36 × 36 × 36 × 36 codes, or `36 ** 6`:

```ts
const show = (codes: number) => codes.toLocaleString('en-US');

console.log('4 digits:', show(10 ** 4));
console.log('8 digits:', show(10 ** 8));
console.log('6 letters or digits:', show(36 ** 6));
console.log('8 letters or digits:', show(36 ** 8));
```

```output
4 digits: 10,000
8 digits: 100,000,000
6 letters or digits: 2,176,782,336
8 letters or digits: 2,821,109,907,456
```

Making a code longer helps more than allowing more symbols. Two more characters make it 1,296 times harder to guess. Allowing capital letters as well, which gives you 62 symbols instead of 36, makes a code of 6 characters only about 26 times harder.

A PIN of 4 digits has 10,000 possibilities. A script that sends 100 guesses a second needs less than two minutes for all of them, so a PIN is only safe if something limits the number of attempts.

## Orders

In how many orders can a delivery van visit its stops? You can choose any stop first, then any of the ones that are left, and so on. For 4 stops that's 4 × 3 × 2 × 1, which is called the **factorial** of 4 and written 4!.

```ts
function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

for (const stops of [4, 8, 12, 16]) {
  console.log(`${stops} stops: ${factorial(stops).toLocaleString('en-US')} orders`);
}
```

```output
4 stops: 24 orders
8 stops: 40,320 orders
12 stops: 479,001,600 orders
16 stops: 20,922,789,888,000 orders
```

A program that checks a million orders a second is done with 8 stops at once. It needs 8 minutes for 12 stops, and 8 months for 16. A computer that's ten times faster only gets you about one stop further. So when a problem asks for the best order of many things, look for a method that doesn't try them all, or accept a result that's good without being the best. Route planners do the latter.

## Picking a few

A change needs two reviewers from a team of 5. There are 5 choices for the first and 4 for the second, which makes 20. But Ana and then Bo are the same two people as Bo and then Ana. Every pair was counted twice, so there are 10.

This function does the same for any numbers. After each choice, it divides by how many people are in the group so far, because any of them could have been the last one picked:

```ts
function choose(from: number, pick: number): number {
  let ways = 1;
  for (let i = 0; i < pick; i += 1) ways = (ways * (from - i)) / (i + 1);
  return ways;
}

console.log('2 from 5:', choose(5, 2));
console.log('2 from 50:', choose(50, 2));
console.log('5 from 50:', choose(50, 5));
```

```output
2 from 5: 10
2 from 50: 1225
5 from 50: 2118760
```

Before you multiply, ask whether the order matters. If it does, as in a code or a route, you're counting **permutations**, and you keep every order. If it doesn't, as in a team, you're counting **combinations**, and you divide by the number of orders that each group was counted in.

**Try it:** invite codes are easier to read out without 0, O, 1 and I, which leaves 32 symbols. How many codes of 8 characters does that give you, compared with 36 symbols?
