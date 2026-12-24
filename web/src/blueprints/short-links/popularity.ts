/**
 * Which link the next click is for. The second most popular link gets half the clicks of the first,
 * the third gets a third, and so on, which is roughly how popularity works on the web.
 */
export class Popularity {
  /** The weight of each link plus all the more popular ones. */
  readonly #upTo: Float64Array;
  readonly #total: number;

  constructor(links: number) {
    this.#upTo = new Float64Array(links);
    let total = 0;
    for (let link = 0; link < links; link++) {
      total += 1 / (link + 1);
      this.#upTo[link] = total;
    }
    this.#total = total;
  }

  /** The part of all clicks that go to one link. */
  shareOf(link: number): number {
    return 1 / (link + 1) / this.#total;
  }

  /** The link for a number from 0 up to 1. */
  pick(luck: number): number {
    const wanted = luck * this.#total;
    let low = 0;
    let high = this.#upTo.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((this.#upTo[middle] ?? 0) < wanted) low = middle + 1;
      else high = middle;
    }
    return low;
  }
}
