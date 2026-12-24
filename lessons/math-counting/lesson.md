> **Combinatorics** is the part of mathematics that's mostly about counting: in how many ways can something happen, without listing them all? When you make several choices one after the other, you multiply the number of options for each.

A settings page has 3 themes, 2 layouts and 4 languages, and it looks different when you're signed in. Someone asks if you've tested every combination. Before you answer, it helps to know how many there are.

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
console.log(cases.length);
console.log(3 * 2 * 4 * 2);
```

```output
48
48
```

When choices don't affect each other, multiply them. Every new setting multiplies the total again, so one more setting with 3 values turns 48 cases into 144. That's why teams test the combinations most likely to break, or every pair of settings, and leave the rest.

## Codes and passwords

A code is the same choice made several times over. With 36 letters and digits and 6 positions, that's 36 × 36 × 36 × 36 × 36 × 36, or `36 ** 6`.

```ts
console.log('4 digits:', 10 ** 4);
console.log('8 digits:', 10 ** 8);
console.log('6 letters or digits:', 36 ** 6);
console.log('8 letters or digits:', 36 ** 8);
```

```output
4 digits: 10000
8 digits: 100000000
6 letters or digits: 2176782336
8 letters or digits: 2821109907456
```

Adding characters helps more than adding symbols to choose from. Two more characters made the last code 1,296 times harder to guess. Going from 36 symbols to 62 by allowing capitals makes a 6-character code only about 26 times harder.

A 4-digit PIN has just 10,000 possibilities, and a script can try them all in no time. It's only safe when something limits the number of tries.

## Orders

How many orders can a delivery van visit its stops in? There's a choice of all the stops first, then one fewer, and so on. For 4 stops that's 4 × 3 × 2 × 1. This is called a factorial, written 4!.

```ts
function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}
for (const stops of [4, 8, 12, 16]) {
  console.log(`${stops} stops: ${factorial(stops)} orders`);
}
```

```output
4 stops: 24 orders
8 stops: 40320 orders
12 stops: 479001600 orders
16 stops: 20922789888000 orders
```

Trying every order is fine for 8 stops. For 16 there are more than 20 trillion, and a computer ten times faster gets you about one stop further. When you see a problem that asks for the best order of many things, look for a method that doesn't try them all, or accept an answer that's good enough.

## Picking a few

Two reviewers have to be picked from a team of 5. There are 5 choices for the first and 4 for the second, which makes 20. But picking Ana and then Bo gives you the same two people as Bo and then Ana, so each pair was counted twice, and there are 10.

```ts
function choose(from: number, pick: number): number {
  let ways = 1;
  for (let i = 1; i <= pick; i += 1) ways = (ways * (from - pick + i)) / i;
  return ways;
}
console.log(choose(5, 2));
console.log(choose(50, 2));
console.log(choose(50, 5));
```

```output
10
1225
2118760
```

Ask yourself whether the order matters. If it does, as in a code or a route, keep every order. If it doesn't, as in a team, divide by the number of orders you've counted more than once.

**Try it:** invite codes are easier to read out without 0, O, 1 and I, which leaves 32 symbols. How many 8-character codes does that give, compared with 36 symbols?
