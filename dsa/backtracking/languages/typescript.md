JavaScript has nothing built in for combinations. The bug to watch for is saving the list without copying it. Every answer is then the same array, and it's empty by the time you print it.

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

console.log(pairs(false));
console.log(pairs(true));
```

```output
[ [], [], [] ]
[ [ 'a', 'b' ], [ 'a', 'c' ], [ 'b', 'c' ] ]
```

If you might not need every answer, use a generator. It stops working as soon as you stop asking, and `yield*` passes on what the inner call finds.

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
