class TwoStackQueue<T> {
  readonly #arriving: T[] = [];
  readonly #leaving: T[] = [];

  enqueue(item: T): void {
    this.#arriving.push(item);
  }

  dequeue(): T {
    if (this.#leaving.length === 0) this.#pour();
    if (this.#leaving.length === 0) throw new Error('The queue is empty');
    return this.#leaving.pop() as T;
  }

  #pour(): void {
    console.log(`Pouring ${this.#arriving.length}`);
    while (this.#arriving.length > 0) this.#leaving.push(this.#arriving.pop() as T);
  }
}

const calls = new TwoStackQueue<string>();
calls.enqueue('Ana');
calls.enqueue('Bo');
calls.enqueue('Cy');
console.log(`Answering ${calls.dequeue()}`);

calls.enqueue('Dee');
console.log(`Answering ${calls.dequeue()}`);
console.log(`Answering ${calls.dequeue()}`);
console.log(`Answering ${calls.dequeue()}`);
