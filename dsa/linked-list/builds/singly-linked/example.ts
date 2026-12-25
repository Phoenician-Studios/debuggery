interface ListNode<T> {
  value: T;
  next: ListNode<T> | null;
}

class LinkedList<T> {
  #head: ListNode<T> | null = null;
  #tail: ListNode<T> | null = null;

  prepend(value: T): void {
    this.#head = { value, next: this.#head };
    this.#tail ??= this.#head;
  }

  append(value: T): void {
    const node: ListNode<T> = { value, next: null };
    if (this.#tail) this.#tail.next = node;
    else this.#head = node;
    this.#tail = node;
  }

  /** Removes the first match. Returns whether there was one. */
  remove(value: T): boolean {
    let previous: ListNode<T> | null = null;
    let node = this.#head;
    while (node && node.value !== value) {
      previous = node;
      node = node.next;
    }
    if (!node) return false;

    if (previous) previous.next = node.next;
    else this.#head = node.next;
    if (node === this.#tail) this.#tail = previous;
    return true;
  }

  reverse(): void {
    let previous: ListNode<T> | null = null;
    let node = this.#head;
    this.#tail = this.#head;
    while (node) {
      const next: ListNode<T> | null = node.next;
      node.next = previous;
      previous = node;
      node = next;
    }
    this.#head = previous;
  }

  toString(): string {
    const values: T[] = [];
    for (let node = this.#head; node; node = node.next) values.push(node.value);
    return values.join(' -> ');
  }
}

const stops = new LinkedList<string>();
stops.append('Park');
stops.append('Museum');
stops.append('Harbor');
stops.prepend('Station');
console.log(`Route: ${stops}`);

stops.remove('Harbor');
stops.append('Market');
console.log(`Harbor replaced: ${stops}`);

stops.reverse();
console.log(`Way back: ${stops}`);
