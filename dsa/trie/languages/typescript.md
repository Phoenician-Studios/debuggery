JavaScript has no trie. For a few thousand words you don't need one, because `filter` with `startsWith` is fast enough to run on every key press:

```ts
const words = ['care', 'dog', 'card', 'cat', 'car'];
console.log(words.filter((word) => word.startsWith('car')).sort());
```

```output
[ 'car', 'card', 'care' ]
```

For a long list that rarely changes, sort the words once. A binary search then finds the place where the prefix would go. The matches start there, one after the other:

```ts
const words = ['car', 'card', 'care', 'cat', 'dog'];

function startingWith(prefix: string): string[] {
  let low = 0;
  let high = words.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (words[middle] < prefix) low = middle + 1;
    else high = middle;
  }

  const matches: string[] = [];
  for (let i = low; i < words.length && words[i].startsWith(prefix); i += 1) {
    matches.push(words[i]);
  }
  return matches;
}

console.log('Starting with car:', startingWith('car'));
console.log('Starting with d:', startingWith('d'));
```

```output
Starting with car: [ 'car', 'card', 'care' ]
Starting with d: [ 'dog' ]
```

Sort the list with a plain `sort()`. It compares strings in the same way as `<`, which the search uses. `localeCompare` has a different order, and the search would miss words.

To go through the letters of a word, use `for...of`, as the build does. `word[i]` cuts an emoji in half, because the indexes of a string count UTF-16 code units, and most emoji take at least two of them.
