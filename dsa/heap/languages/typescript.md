JavaScript has no heap or priority queue. In an interview, say so and ask whether you can assume one. Many interviewers will let you, and it shows that you know what you'd need.

For a short list, sorting is the honest choice. When all the items are known up front, sort them once and walk along.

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

What you shouldn't do is sort again after every add. That costs far more than a heap once the list gets long.

A useful heap takes a comparator, just like `sort`. Then the same class works for any item, and a max-heap is only a different function. Here's the half that adds items. Taking the top one works like `pop` in the build above, with the comparator in place of `<`.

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
console.log(longest.peek());
```

```output
watermelon
```
