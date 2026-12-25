JavaScript has nothing built in for combinations, so you write the search yourself. The most common bug is to save the list without copying it. This function finds all pairs of three letters, first without a copy and then with one:

```ts
function pairs(copy: boolean): string[][] {
  const answers: string[][] = [];
  const chosen: string[] = [];
  const choose = (start: number) => {
    if (chosen.length === 2) {
      answers.push(copy ? [...chosen] : chosen);
      return;
    }
    for (let i = start; i < 3; i += 1) {
      chosen.push('abc'[i]);
      choose(i + 1);
      chosen.pop();
    }
  };
  choose(0);
  return answers;
}

console.log('Without a copy:', pairs(false));
console.log('With a copy:', pairs(true));
```

```output
Without a copy: [ [], [], [] ]
With a copy: [ [ 'a', 'b' ], [ 'a', 'c' ], [ 'b', 'c' ] ]
```

Without the copy, all three answers are the same array, and by the time you print it, every letter has been removed again.

If you may not need every answer, write the search as a generator. It only runs until the caller stops asking. This one creates all arrangements of some letters, and the loop ends at the first one that starts with "b":

```ts
function* arrangements(letters: string): Generator<string> {
  if (letters === '') yield '';
  for (const [i, letter] of [...letters].entries()) {
    const others = letters.slice(0, i) + letters.slice(i + 1);
    for (const rest of arrangements(others)) yield letter + rest;
  }
}

for (const arrangement of arrangements('abc')) {
  console.log(arrangement);
  if (arrangement.startsWith('b')) break;
}
```

```output
abc
acb
bac
```
