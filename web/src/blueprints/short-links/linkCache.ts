const nothing = -1;

/**
 * The links the servers share a copy of. When it's full, the one used longest ago goes. The links
 * are a chain in the order they were used, because a run looks up hundreds of thousands of them.
 */
export class LinkCache {
  readonly #room: number;
  readonly #keepSeconds: number;
  /** When each link was read from the database. -Infinity when there's no copy. */
  readonly #readAt: Float64Array;
  readonly #before: Int32Array;
  readonly #after: Int32Array;
  #newest = nothing;
  #oldest = nothing;
  #size = 0;

  /** Links are numbered from 0 up to `links`. */
  constructor(links: number, room: number, keepSeconds: number) {
    this.#room = room;
    this.#keepSeconds = keepSeconds;
    this.#readAt = new Float64Array(links).fill(-Infinity);
    this.#before = new Int32Array(links).fill(nothing);
    this.#after = new Int32Array(links).fill(nothing);
  }

  get size(): number {
    return this.#size;
  }

  /** When the copy was read from the database. Undefined when there's none to use. */
  use(link: number, now: number): number | undefined {
    const readAt = this.#readAt[link] ?? -Infinity;
    if (readAt === -Infinity) return undefined;
    if (now - readAt > this.#keepSeconds) {
      this.#drop(link);
      return undefined;
    }
    this.#keepAsNewest(link, readAt);
    return readAt;
  }

  keep(link: number, readAt: number): void {
    if (this.#room === 0) return;
    this.#keepAsNewest(link, readAt);
    if (this.#size > this.#room) this.#drop(this.#oldest);
  }

  clear(): void {
    while (this.#oldest !== nothing) this.#drop(this.#oldest);
  }

  #keepAsNewest(link: number, readAt: number): void {
    if (this.#newest !== link) {
      this.#drop(link);
      this.#before[link] = this.#newest;
      this.#after[link] = nothing;
      if (this.#newest === nothing) this.#oldest = link;
      else this.#after[this.#newest] = link;
      this.#newest = link;
      this.#size++;
    }
    this.#readAt[link] = readAt;
  }

  #drop(link: number): void {
    if (this.#readAt[link] === -Infinity) return;
    const before = this.#before[link] ?? nothing;
    const after = this.#after[link] ?? nothing;
    if (before === nothing) this.#oldest = after;
    else this.#after[before] = after;
    if (after === nothing) this.#newest = before;
    else this.#before[after] = before;
    this.#readAt[link] = -Infinity;
    this.#size--;
  }
}
