export class RecentCache<T> {
  readonly #limit: number;
  readonly #items = new Map<string, T>();

  constructor(limit: number) {
    this.#limit = limit;
  }

  get(key: string): T | undefined {
    const value = this.#items.get(key);
    if (value === undefined) return undefined;
    // Taking it out and putting it back moves it to the end.
    this.#items.delete(key);
    this.#items.set(key, value);
    return value;
  }

  set(key: string, value: T): void {
    if (this.#items.size >= this.#limit) {
      const [oldest] = this.#items.keys();
      this.#items.delete(oldest);
    }
    this.#items.delete(key);
    this.#items.set(key, value);
  }
}
