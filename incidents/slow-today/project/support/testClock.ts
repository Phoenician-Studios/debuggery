import type { Clock } from '../src/clock.ts';

interface Repeat {
  next: number;
  ms: number;
  work: () => Promise<void>;
}

/** A clock that only moves when it's told to, and does what falls due on the way. */
export class TestClock implements Clock {
  private time: number;
  private repeats: Repeat[] = [];

  constructor(start: string) {
    this.time = Date.parse(start);
  }

  now(): Date {
    return new Date(this.time);
  }

  every(ms: number, work: () => Promise<void>): () => void {
    const repeat = { next: this.time + ms, ms, work };
    this.repeats.push(repeat);
    return () => void (this.repeats = this.repeats.filter((other) => other !== repeat));
  }

  /** Something took this long. */
  pass(ms: number): void {
    this.time += ms;
  }

  async moveTo(moment: string): Promise<void> {
    const end = Date.parse(moment);
    for (;;) {
      const due = this.repeats
        .filter(({ next }) => next <= end)
        .toSorted((a, b) => a.next - b.next)
        .at(0);
      if (!due) break;
      this.time = Math.max(this.time, due.next);
      await due.work();
      due.next = this.time + due.ms;
    }
    this.time = Math.max(this.time, end);
  }
}
