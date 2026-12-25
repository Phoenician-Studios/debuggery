const removed = Symbol('removed');

interface Entry<V> {
  readonly key: string;
  value: V;
}

type Slot<V> = Entry<V> | typeof removed | undefined;

const badHash = (key: string) => key.length;

class ProbingMap<V> {
  #slots = new Array<Slot<V>>(8).fill(undefined);
  /** Slots that aren't empty, including the ones marked as removed. */
  #used = 0;

  get(key: string): V | undefined {
    const slot = this.#slots[this.#locate(key)];
    return typeof slot === 'object' ? slot.value : undefined;
  }

  set(key: string, value: V): void {
    const existing = this.#slots[this.#locate(key)];
    if (typeof existing === 'object') {
      existing.value = value;
      return;
    }
    if (this.#used + 1 > this.#slots.length * 0.75) this.#rebuild();
    this.#slots[this.#locate(key)] = { key, value };
    this.#used += 1;
  }

  delete(key: string): void {
    const index = this.#locate(key);
    if (typeof this.#slots[index] === 'object') this.#slots[index] = removed;
  }

  slots(): string {
    const show = (slot: Slot<V>) => (typeof slot === 'object' ? slot.key : slot ? 'x' : '-');
    return this.#slots.map(show).join(' ');
  }

  /** The slot that holds the key, or the empty slot where the search ended. */
  #locate(key: string): number {
    let index = badHash(key) % this.#slots.length;
    for (;;) {
      const slot = this.#slots[index];
      if (slot === undefined) return index;
      if (typeof slot === 'object' && slot.key === key) return index;
      index = (index + 1) % this.#slots.length;
    }
  }

  #rebuild(): void {
    const entries = this.#slots.filter((slot) => typeof slot === 'object');
    this.#slots = new Array<Slot<V>>(Math.max(8, entries.length * 2)).fill(undefined);
    this.#used = entries.length;
    for (const entry of entries) this.#slots[this.#locate(entry.key)] = entry;
  }
}

const ages = new ProbingMap<number>();
ages.set('Ana', 31);
ages.set('Bea', 45);
ages.set('Cy', 28);
ages.set('Dee', 52);
console.log(`Slots: ${ages.slots()}`);

ages.delete('Bea');
console.log(`Bea removed: ${ages.slots()}`);
console.log(`Dee is ${ages.get('Dee')}`);

ages.set('Eli', 19);
ages.set('Fay', 60);
ages.set('Gus', 37);
console.log(`Rebuilt: ${ages.slots()}`);
