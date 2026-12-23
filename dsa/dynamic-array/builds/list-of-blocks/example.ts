const blockSize = 4;

class BlockList<T> {
  readonly #blocks: T[][] = [];
  #length = 0;

  get length(): number {
    return this.#length;
  }

  get blockCount(): number {
    return this.#blocks.length;
  }

  append(item: T): void {
    if (this.#length === this.#blocks.length * blockSize) {
      this.#blocks.push(new Array<T>(blockSize));
    }
    const { block, slot } = this.#locate(this.#length);
    this.#blocks[block][slot] = item;
    this.#length += 1;
  }

  get(index: number): T {
    if (index < 0 || index >= this.#length) throw new RangeError(`No item at ${index}`);
    const { block, slot } = this.#locate(index);
    return this.#blocks[block][slot];
  }

  #locate(index: number): { block: number; slot: number } {
    return { block: Math.floor(index / blockSize), slot: index % blockSize };
  }
}

const squares = new BlockList<number>();
for (let n = 0; n < 10; n += 1) squares.append(n * n);

console.log(`${squares.length} items in ${squares.blockCount} blocks`);
console.log(`Item 6 is ${squares.get(6)}, in block 1 at slot 2`);
console.log(`Item 9 is ${squares.get(9)}, in block 2 at slot 1`);
