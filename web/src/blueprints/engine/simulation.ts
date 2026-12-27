interface PlannedEvent {
  at: number;
  /** Events planned for the same moment happen in the order they were planned. */
  order: number;
  happen: () => void;
}

/** Raised when a run plans far more than any sensible design would, so it can't freeze the page. */
export class TooManyEventsError extends Error {
  override name = 'TooManyEventsError';
}

/** A clock that jumps from one planned event to the next, so an evening takes a moment. Seconds. */
export class Simulation {
  #now = 0;
  #planned: PlannedEvent[] = [];
  #order = 0;
  readonly #maxEvents: number;

  constructor(maxEvents = 5_000_000) {
    this.#maxEvents = maxEvents;
  }

  get now(): number {
    return this.#now;
  }

  after(seconds: number, happen: () => void): void {
    this.at(this.#now + Math.max(0, seconds), happen);
  }

  /** Plans something for a moment on the clock. One that has passed happens next. */
  at(moment: number, happen: () => void): void {
    this.#add({ at: Math.max(this.#now, moment), order: this.#order++, happen });
  }

  /** Plays every event up to and including this moment. */
  runUntil(end: number): void {
    for (let next = this.#planned[0]; next && next.at <= end; next = this.#planned[0]) {
      if (this.#order > this.#maxEvents) throw new TooManyEventsError();
      this.#removeFirst();
      this.#now = next.at;
      next.happen();
    }
    this.#now = end;
  }

  // The plan is a heap: a parent always happens before its two children.

  #add(event: PlannedEvent): void {
    const heap = this.#planned;
    let place = heap.length;
    while (place > 0) {
      const parentPlace = (place - 1) >> 1;
      const parent = heap[parentPlace];
      if (!parent || isBefore(parent, event)) break;
      heap[place] = parent;
      place = parentPlace;
    }
    heap[place] = event;
  }

  #removeFirst(): void {
    const heap = this.#planned;
    const last = heap.pop();
    if (!last || heap.length === 0) return;
    let place = 0;
    for (;;) {
      const left = heap[2 * place + 1];
      if (!left) break;
      const right = heap[2 * place + 2];
      const isRight = right !== undefined && isBefore(right, left);
      const child = isRight ? right : left;
      if (isBefore(last, child)) break;
      heap[place] = child;
      place = 2 * place + (isRight ? 2 : 1);
    }
    heap[place] = last;
  }
}

function isBefore(a: PlannedEvent, b: PlannedEvent): boolean {
  return a.at < b.at || (a.at === b.at && a.order < b.order);
}
