class DynamicArray<T> {
  #block = new Array<T | undefined>(2);
  #length = 0;

  get length(): number {
    return this.#length;
  }

  get capacity(): number {
    return this.#block.length;
  }

  get(index: number): T {
    this.#check(index);
    return this.#block[index] as T;
  }

  append(item: T): void {
    this.insert(this.#length, item);
  }

  insert(index: number, item: T): void {
    if (index !== this.#length) this.#check(index);
    if (this.#length === this.capacity) this.#grow();
    for (let i = this.#length; i > index; i -= 1) {
      this.#block[i] = this.#block[i - 1];
    }
    this.#block[index] = item;
    this.#length += 1;
  }

  remove(index: number): T {
    const removed = this.get(index);
    for (let i = index; i < this.#length - 1; i += 1) {
      this.#block[i] = this.#block[i + 1];
    }
    this.#length -= 1;
    this.#block[this.#length] = undefined;
    return removed;
  }

  #grow(): void {
    const bigger = new Array<T | undefined>(this.capacity * 2);
    for (let i = 0; i < this.#length; i += 1) bigger[i] = this.#block[i];
    this.#block = bigger;
  }

  #check(index: number): void {
    if (index < 0 || index >= this.#length) {
      throw new RangeError(`No item at ${index}, length is ${this.#length}`);
    }
  }
}

const cities = new DynamicArray<string>();
for (const city of ['Lagos', 'Lima', 'Oslo', 'Pune', 'Quito']) {
  cities.append(city);
  console.log(`${cities.length} of ${cities.capacity} slots used`);
}

cities.insert(1, 'Leeds');
console.log(`Position 1: ${cities.get(1)}, position 2: ${cities.get(2)}`);
console.log(`Removed ${cities.remove(0)}, first is now ${cities.get(0)}`);

try {
  cities.get(7);
} catch (error) {
  console.log((error as Error).message);
}
