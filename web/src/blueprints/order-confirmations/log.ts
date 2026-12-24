export type EventKind =
  | 'order saved'
  | 'order refused'
  | 'checkout failed'
  | 'oversold'
  | 'job sent'
  | 'job not sent'
  | 'email sent'
  | 'email sent again'
  | 'email without order'
  | 'repeat refused'
  | 'repeat skipped'
  | 'email failed'
  | 'invoice failed'
  | 'job dropped'
  | 'email given up'
  | 'job set aside'
  | 'job handed out again'
  | 'job lost in crash'
  | 'order found without email'
  | 'mail slow'
  | 'mail recovered'
  | 'workers crashed'
  | 'queue down';

/** Something that happened to one order, or to the whole shop when there's no order. */
export interface LogEvent {
  /** Seconds since the afternoon started. */
  at: number;
  kind: EventKind;
  order?: number;
  /** How long it took, in seconds. */
  took?: number;
  /** How many times the job has been handed out. */
  delivery?: number;
}

/** Thousands of orders look alike, so only the first few of each kind are kept. */
const linesOfEachKind = 6;

export class Log {
  readonly lines: LogEvent[] = [];
  readonly #counts = new Map<EventKind, number>();

  write(event: LogEvent): void {
    const before = this.countOf(event.kind);
    this.#counts.set(event.kind, before + 1);
    if (before < linesOfEachKind) this.lines.push(event);
  }

  countOf(kind: EventKind): number {
    return this.#counts.get(kind) ?? 0;
  }

  firstOf(kind: EventKind): number | undefined {
    return this.lines.find((line) => line.kind === kind)?.at;
  }
}
