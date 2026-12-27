interface Ticket {
  customer: number;
  soldAt: number;
}

/** The seats table and the tickets table, as the database sees them. Seat 0 is the best one. */
export class Seats {
  readonly #holder: (number | null)[];
  readonly #heldSince: number[];
  readonly #tickets: Ticket[][];
  #free: readonly number[] | null = null;
  #sold = 0;

  constructor(count: number) {
    this.#holder = Array.from({ length: count }, () => null);
    this.#heldSince = Array.from({ length: count }, () => 0);
    this.#tickets = Array.from({ length: count }, () => []);
  }

  get count(): number {
    return this.#tickets.length;
  }

  /** How many different seats have a ticket. */
  get sold(): number {
    return this.#sold;
  }

  /** Held by someone who hasn't paid. */
  get held(): number {
    return this.#tickets.length - this.#sold - this.free().length;
  }

  get isSoldOut(): boolean {
    return this.#sold === this.#tickets.length;
  }

  isFree(seat: number): boolean {
    return this.#holder[seat] === null && this.#tickets[seat]?.length === 0;
  }

  heldSince(seat: number): number {
    return this.#heldSince[seat] ?? 0;
  }

  holderOf(seat: number): number | null {
    return this.#holder[seat] ?? null;
  }

  /** Oldest first. More than one means the seat was sold twice. */
  ticketsFor(seat: number): readonly Ticket[] {
    return this.#tickets[seat] ?? [];
  }

  /** The seats anyone can still pick, best first. Never changes once handed out. */
  free(): readonly number[] {
    if (this.#free) return this.#free;
    const free: number[] = [];
    for (let seat = 0; seat < this.count; seat++) if (this.isFree(seat)) free.push(seat);
    return (this.#free = free);
  }

  hold(seat: number, customer: number, now: number): void {
    this.#holder[seat] = customer;
    this.#heldSince[seat] = now;
    this.#free = null;
  }

  /** Frees a seat, unless it was paid for or has been held again since. */
  release(seat: number, customer: number, heldSince: number): boolean {
    const isSameHold = this.#holder[seat] === customer && this.#heldSince[seat] === heldSince;
    if (!isSameHold || this.ticketsFor(seat).length > 0) return false;
    this.#holder[seat] = null;
    this.#free = null;
    return true;
  }

  sell(seat: number, customer: number, now: number): void {
    const tickets = this.#tickets[seat];
    if (!tickets || tickets.some((ticket) => ticket.customer === customer)) return;
    if (tickets.length === 0) this.#sold++;
    tickets.push({ customer, soldAt: now });
    this.#free = null;
  }
}
