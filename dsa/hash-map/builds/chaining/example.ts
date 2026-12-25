interface Entry<V> {
  readonly key: string;
  value: V;
}

function hash(key: string): number {
  let result = 0;
  for (let i = 0; i < key.length; i += 1) {
    result = (Math.imul(result, 31) + key.charCodeAt(i)) >>> 0;
  }
  return result;
}

const emptyBuckets = <V>(count: number): Entry<V>[][] => Array.from({ length: count }, () => []);

class ChainedMap<V> {
  #buckets = emptyBuckets<V>(4);
  #size = 0;

  get size(): number {
    return this.#size;
  }

  get bucketCount(): number {
    return this.#buckets.length;
  }

  get(key: string): V | undefined {
    return this.#bucketFor(key).find((entry) => entry.key === key)?.value;
  }

  set(key: string, value: V): void {
    const existing = this.#bucketFor(key).find((entry) => entry.key === key);
    if (existing) {
      existing.value = value;
      return;
    }
    if (this.#size + 1 > this.#buckets.length * 0.75) this.#grow();
    this.#bucketFor(key).push({ key, value });
    this.#size += 1;
  }

  delete(key: string): boolean {
    const bucket = this.#bucketFor(key);
    const index = bucket.findIndex((entry) => entry.key === key);
    if (index === -1) return false;
    bucket.splice(index, 1);
    this.#size -= 1;
    return true;
  }

  #bucketFor(key: string): Entry<V>[] {
    return this.#buckets[hash(key) % this.#buckets.length];
  }

  #grow(): void {
    const entries = this.#buckets.flat();
    this.#buckets = emptyBuckets(this.#buckets.length * 2);
    for (const entry of entries) this.#bucketFor(entry.key).push(entry);
  }
}

console.log(`Hash of tea: ${hash('tea')}, of eat: ${hash('eat')}`);

const stock = new ChainedMap<number>();
stock.set('tea', 12);
stock.set('rice', 40);
stock.set('salt', 7);
console.log(`${stock.size} entries in ${stock.bucketCount} buckets`);

stock.set('tea', 11);
stock.set('oats', 3);
console.log(`${stock.size} entries in ${stock.bucketCount} buckets`);

console.log(`Tea in stock: ${stock.get('tea')}`);
stock.delete('tea');
console.log(`Tea in stock: ${stock.get('tea') ?? 'not found'}`);
