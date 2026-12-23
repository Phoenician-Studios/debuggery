interface StackNode<T> {
  readonly item: T;
  readonly below: StackNode<T> | null;
}

class LinkedStack<T> {
  #top: StackNode<T> | null = null;

  push(item: T): void {
    this.#top = { item, below: this.#top };
  }

  pop(): T {
    if (!this.#top) throw new Error('The stack is empty');
    const { item, below } = this.#top;
    this.#top = below;
    return item;
  }

  /** A second stack with the same items. It shares the nodes, so this is O(1). */
  copy(): LinkedStack<T> {
    const copy = new LinkedStack<T>();
    copy.#top = this.#top;
    return copy;
  }

  toString(): string {
    const items: T[] = [];
    for (let node = this.#top; node; node = node.below) items.push(node.item);
    return items.join(', ');
  }
}

const edits = new LinkedStack<string>();
edits.push('write title');
edits.push('add photo');
const saved = edits.copy();

edits.push('crop photo');
console.log(`Undo: ${edits.pop()}`);
console.log(`Undo: ${edits.pop()}`);
edits.push('add map');

console.log(`Now: ${edits}`);
console.log(`Saved: ${saved}`);
