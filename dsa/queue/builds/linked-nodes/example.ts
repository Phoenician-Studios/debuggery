interface QueueNode<T> {
  item: T;
  next: QueueNode<T> | null;
}

class LinkedQueue<T> {
  #first: QueueNode<T> | null = null;
  #last: QueueNode<T> | null = null;

  get isEmpty(): boolean {
    return this.#first === null;
  }

  enqueue(item: T): void {
    const node: QueueNode<T> = { item, next: null };
    if (this.#last) this.#last.next = node;
    else this.#first = node;
    this.#last = node;
  }

  dequeue(): T {
    if (!this.#first) throw new Error('The queue is empty');
    const { item, next } = this.#first;
    this.#first = next;
    if (!next) this.#last = null;
    return item;
  }
}

const orders = new LinkedQueue<string>();
orders.enqueue('soup');
console.log(`Serving ${orders.dequeue()}`);

orders.enqueue('salad');
orders.enqueue('bread');
while (!orders.isEmpty) console.log(`Serving ${orders.dequeue()}`);

try {
  orders.dequeue();
} catch (error) {
  console.log((error as Error).message);
}
