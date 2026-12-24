export type EventKind =
  | 'link sent'
  | 'link read'
  | 'click failed'
  | 'link saved'
  | 'code taken'
  | 'link replaced'
  | 'link not saved'
  | 'link turned away'
  | 'link taken down'
  | 'taken-down link sent'
  | 'codes guessed'
  | 'read on air'
  | 'cache restarted';

/** Something that happened to one link, or to the whole system when there's no code. */
export interface LogEvent {
  /** Seconds since the morning started. */
  at: number;
  kind: EventKind;
  code?: string;
  /** How long it took, in seconds. */
  took?: number;
  /** Links that a stranger opened by trying codes. */
  opened?: number;
}

/** Hundreds of thousands of clicks look alike, so only the first few of each kind are kept. */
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
}
