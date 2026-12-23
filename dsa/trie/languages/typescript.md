JavaScript has no trie. For a few thousand words, `filter` with `startsWith` is quick enough to run on every key press, and it's one line.

```ts
const words = ['care', 'dog', 'card', 'cat', 'car'];
console.log(words.filter((word) => word.startsWith('car')).sort());
```

```output
[ 'car', 'card', 'care' ]
```

For a long list that rarely changes, sort it once and search for where the prefix would go. The matches start there and sit side by side.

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
  const end = words.findIndex((word, index) => index >= low && !word.startsWith(prefix));
  return words.slice(low, end === -1 ? undefined : end);
}

console.log(startingWith('car'));
console.log(startingWith('d'));
```

```output
[ 'car', 'card', 'care' ]
[ 'dog' ]
```

Loop over a word with `for...of`, as the build does. `word[i]` cuts an emoji in half, because strings are indexed by UTF-16 unit. `<` and a plain `sort()` compare the same units, so they agree with each other. `localeCompare` uses a different order and would break the search.
