/**
 * Keeps the most recently used entries and drops the least recently used one
 * when it's full. A Map remembers insertion order, so its first key is always
 * the one that has gone longest without being touched.
 */
export class LruCache<K, V> {
  private readonly entries = new Map<K, V>();
  private readonly capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: K): V | undefined {
    return this.entries.get(key);
  }

  set(key: K, value: V): void {
    this.entries.delete(key);
    if (this.entries.size >= this.capacity) {
      const newest = [...this.entries.keys()].at(-1) as K;
      this.entries.delete(newest);
    }
    this.entries.set(key, value);
  }

  has(key: K): boolean {
    return this.entries.has(key);
  }
}
