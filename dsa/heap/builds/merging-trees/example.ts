interface HeapNode {
  readonly item: number;
  left: HeapNode | null;
  right: HeapNode | null;
}

function merge(a: HeapNode | null, b: HeapNode | null): HeapNode | null {
  if (!a) return b;
  if (!b) return a;
  const [top, other] = a.item <= b.item ? [a, b] : [b, a];
  const merged = merge(top.right, other);
  top.right = top.left;
  top.left = merged;
  return top;
}

class MergingHeap {
  #top: HeapNode | null = null;

  get isEmpty(): boolean {
    return this.#top === null;
  }

  push(item: number): void {
    this.#top = merge(this.#top, { item, left: null, right: null });
  }

  pop(): number {
    if (!this.#top) throw new Error('The heap is empty');
    const { item, left, right } = this.#top;
    this.#top = merge(left, right);
    return item;
  }

  /** Takes everything from the other heap, which is empty afterwards. */
  absorb(other: MergingHeap): void {
    this.#top = merge(this.#top, other.#top);
    other.#top = null;
  }
}

function heapOf(...items: number[]): MergingHeap {
  const heap = new MergingHeap();
  for (const item of items) heap.push(item);
  return heap;
}

const morning = heapOf(9, 4, 7);
const evening = heapOf(8, 1, 6);
console.log(`First in the morning: ${morning.pop()}`);

morning.absorb(evening);
const rest: number[] = [];
while (!morning.isEmpty) rest.push(morning.pop());
console.log(`Both together: ${rest.join(' ')}`);
console.log(`Evening is ${evening.isEmpty ? 'empty' : 'not empty'}`);
