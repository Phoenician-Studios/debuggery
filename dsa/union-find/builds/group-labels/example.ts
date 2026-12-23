class Groups {
  readonly #labels: number[];
  #count: number;

  constructor(size: number) {
    this.#labels = Array.from({ length: size }, (_, item) => item);
    this.#count = size;
  }

  get count(): number {
    return this.#count;
  }

  find(item: number): number {
    return this.#labels[item];
  }

  /** Returns false when they were already together. */
  union(a: number, b: number): boolean {
    const from = this.find(a);
    const to = this.find(b);
    if (from === to) return false;
    for (const [item, label] of this.#labels.entries()) {
      if (label === from) this.#labels[item] = to;
    }
    this.#count -= 1;
    return true;
  }

  together(a: number, b: number): boolean {
    return this.find(a) === this.find(b);
  }

  toString(): string {
    return this.#labels.join(' ');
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
console.log(`Labels: ${computers}`);
