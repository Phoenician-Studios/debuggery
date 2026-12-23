class Groups {
  readonly #parents: number[];
  readonly #sizes: number[];
  #count: number;

  constructor(size: number) {
    this.#parents = Array.from({ length: size }, (_, item) => item);
    this.#sizes = Array(size).fill(1);
    this.#count = size;
  }

  get count(): number {
    return this.#count;
  }

  find(item: number): number {
    while (this.#parents[item] !== item) {
      this.#parents[item] = this.#parents[this.#parents[item]];
      item = this.#parents[item];
    }
    return item;
  }

  /** Returns false when they were already together. */
  union(a: number, b: number): boolean {
    let large = this.find(a);
    let small = this.find(b);
    if (large === small) return false;
    if (this.#sizes[large] < this.#sizes[small]) [large, small] = [small, large];
    this.#parents[small] = large;
    this.#sizes[large] += this.#sizes[small];
    this.#count -= 1;
    return true;
  }

  together(a: number, b: number): boolean {
    return this.find(a) === this.find(b);
  }

  sizeOf(item: number): number {
    return this.#sizes[this.find(item)];
  }
}

const computers = new Groups(6);
computers.union(0, 1);
computers.union(2, 3);
console.log(`0 and 3 together: ${computers.together(0, 3)}`);

console.log(`Joined 1 and 3: ${computers.union(1, 3)}`);
console.log(`0 and 3 together: ${computers.together(0, 3)}`);
console.log(`Joined 0 and 2: ${computers.union(0, 2)}`);
console.log(`Groups: ${computers.count}`);
console.log(`Size of 3's group: ${computers.sizeOf(3)}`);
