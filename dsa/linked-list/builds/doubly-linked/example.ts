class ListNode<T> {
  previous: ListNode<T> = this;
  next: ListNode<T> = this;

  readonly value: T;

  constructor(value: T) {
    this.value = value;
  }
}

class DoublyLinkedList<T> {
  readonly #ends = new ListNode<T | null>(null);

  addFirst(value: T): ListNode<T | null> {
    return this.#insertAfter(this.#ends, new ListNode<T | null>(value));
  }

  addLast(value: T): ListNode<T | null> {
    return this.#insertAfter(this.#ends.previous, new ListNode<T | null>(value));
  }

  /** The node has to be in this list. */
  remove(node: ListNode<T | null>): void {
    node.previous.next = node.next;
    node.next.previous = node.previous;
  }

  moveToFront(node: ListNode<T | null>): void {
    this.remove(node);
    this.#insertAfter(this.#ends, node);
  }

  #insertAfter(place: ListNode<T | null>, node: ListNode<T | null>): ListNode<T | null> {
    node.previous = place;
    node.next = place.next;
    place.next.previous = node;
    place.next = node;
    return node;
  }

  toString(): string {
    const values: (T | null)[] = [];
    for (let node = this.#ends.next; node !== this.#ends; node = node.next) {
      values.push(node.value);
    }
    return values.join(' <-> ');
  }
}

const recent = new DoublyLinkedList<string>();
const notes = recent.addLast('notes');
const photos = recent.addLast('photos');
recent.addLast('music');
recent.addFirst('mail');
console.log(`Start: ${recent}`);

recent.moveToFront(photos);
console.log(`Photos opened: ${recent}`);

recent.remove(notes);
console.log(`Notes closed: ${recent}`);
