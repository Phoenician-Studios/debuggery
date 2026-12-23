class MinHeap {
  readonly #items: number[];

  constructor(items: readonly number[] = []) {
    this.#items = [...items];
    for (let i = Math.floor(this.#items.length / 2) - 1; i >= 0; i -= 1) this.#siftDown(i);
  }

  get size(): number {
    return this.#items.length;
  }

  push(item: number): void {
    this.#items.push(item);
    this.#siftUp(this.#items.length - 1);
  }

  pop(): number {
    if (this.size === 0) throw new Error('The heap is empty');
    this.#swap(0, this.size - 1);
    const smallest = this.#items.pop() as number;
    this.#siftDown(0);
    return smallest;
  }

  toString(): string {
    return this.#items.join(' ');
  }

  #siftUp(index: number): void {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.#items[parent] <= this.#items[index]) return;
      this.#swap(index, parent);
      index = parent;
    }
  }

  #siftDown(index: number): void {
    for (;;) {
      let smallest = index;
      for (const child of [2 * index + 1, 2 * index + 2]) {
        if (child < this.size && this.#items[child] < this.#items[smallest]) smallest = child;
      }
      if (smallest === index) return;
      this.#swap(index, smallest);
      index = smallest;
    }
  }

  #swap(a: number, b: number): void {
    [this.#items[a], this.#items[b]] = [this.#items[b], this.#items[a]];
  }
}

const heap = new MinHeap([9, 4, 7, 1, 8, 2]);
console.log(`Inside: ${heap}`);

heap.push(3);
console.log(`After adding 3: ${heap}`);

const taken: number[] = [];
while (heap.size > 0) taken.push(heap.pop());
console.log(`Taken out: ${taken.join(' ')}`);
