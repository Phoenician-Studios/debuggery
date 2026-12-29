JavaScript has no heap or priority queue. If you need one in an interview, say so, and ask whether you can assume that it exists. Many interviewers agree, because the question is usually about using one, and you've shown that you know what you need.

For a short list, or when you know all the items in advance, you don't need a heap. Sort them once and go through them in order:

```ts
const jobs = [
  { name: 'backup', priority: 3 },
  { name: 'page the doctor', priority: 1 },
  { name: 'send receipt', priority: 2 },
];
const byPriority = jobs.toSorted((a, b) => a.priority - b.priority);
console.log(byPriority.map((job) => job.name));
```

```output
[ 'page the doctor', 'send receipt', 'backup' ]
```

When items keep arriving, don't sort again after every add. Each sort goes through the whole list, while an add to a heap needs only O(log n) steps.

A heap is most useful if it takes a comparator, as `sort` does. The same class then works for any type of item, and a max-heap only needs a different function. This is the half that adds items. Taking the top works like `pop` in the first build, with the comparator instead of `<`:

```ts
class Heap<T> {
  readonly #items: T[] = [];
  readonly #compare: (a: T, b: T) => number;

  constructor(compare: (a: T, b: T) => number) {
    this.#compare = compare;
  }

  push(item: T): void {
    let index = this.#items.push(item) - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.#compare(this.#items[parent], item) <= 0) break;
      this.#items[index] = this.#items[parent];
      index = parent;
    }
    this.#items[index] = item;
  }

  peek(): T | undefined {
    return this.#items[0];
  }
}

const longest = new Heap<string>((a, b) => b.length - a.length);
for (const word of ['fig', 'watermelon', 'pear']) longest.push(word);
console.log('Longest word:', longest.peek());
```

```output
Longest word: watermelon
```
