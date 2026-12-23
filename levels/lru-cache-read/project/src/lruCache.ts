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
    // @probe order "keys from oldest to newest": [...this.entries.keys()]
    return this.entries.get(key); // @fault
  }

  set(key: K, value: V): void {
    this.entries.delete(key);
    this.entries.set(key, value);
    if (this.entries.size > this.capacity) {
      const oldest = this.entries.keys().next().value as K;
      // @probe evicted "key being evicted": oldest
      this.entries.delete(oldest);
    }
  }

  has(key: K): boolean {
    return this.entries.has(key);
  }
}
