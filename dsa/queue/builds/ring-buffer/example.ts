class RingQueue<T> {
  #block = new Array<T | undefined>(4);
  #start = 0;
  #length = 0;

  get length(): number {
    return this.#length;
  }

  enqueue(item: T): void {
    if (this.#length === this.#block.length) this.#grow();
    this.#block[this.#slot(this.#length)] = item;
    this.#length += 1;
  }

  dequeue(): T {
    if (this.#length === 0) throw new Error('The queue is empty');
    const item = this.#block[this.#start] as T;
    this.#block[this.#start] = undefined;
    this.#start = this.#slot(1);
    this.#length -= 1;
    return item;
  }

  /** What each slot of the block holds, to show how the queue wraps around. */
  slots(): string {
    return Array.from(this.#block, (item) => item ?? '-').join(' ');
  }

  /** The slot that is this many places behind the front. */
  #slot(offset: number): number {
    return (this.#start + offset) % this.#block.length;
  }

  #grow(): void {
    const bigger = new Array<T | undefined>(this.#block.length * 2);
    for (let i = 0; i < this.#length; i += 1) bigger[i] = this.#block[this.#slot(i)];
    this.#block = bigger;
    this.#start = 0;
  }
}

const jobs = new RingQueue<string>();
for (const job of ['A', 'B', 'C', 'D']) jobs.enqueue(job);
console.log(`Slots: ${jobs.slots()}`);

console.log(`Took ${jobs.dequeue()} and ${jobs.dequeue()}`);
jobs.enqueue('E');
console.log(`Slots: ${jobs.slots()}`);

jobs.enqueue('F');
jobs.enqueue('G');
console.log(`Slots: ${jobs.slots()}`);
console.log(`Next is ${jobs.dequeue()}, ${jobs.length} left`);
