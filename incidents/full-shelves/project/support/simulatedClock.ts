import type { Clock } from '../src/clock.ts';

interface Alarm {
  at: number;
  ring: () => void;
}

/** A clock that jumps straight to the next thing due, so two days take no time to run. */
export class SimulatedClock implements Clock {
  private time: number;
  private alarms: Alarm[] = [];

  constructor(start: string) {
    this.time = Date.parse(start);
  }

  now(): Date {
    return new Date(this.time);
  }

  sleep(ms: number): Promise<void> {
    return new Promise((resolve) => this.alarms.push({ at: this.time + ms, ring: resolve }));
  }

  at(moment: string | number, work: () => void): void {
    this.alarms.push({ at: new Date(moment).getTime(), ring: work });
  }

  /** Runs until nothing is due any more. Work that waits forever is left waiting. */
  async finish(): Promise<void> {
    await settle();
    while (this.alarms.length > 0) {
      this.time = Math.min(...this.alarms.map(({ at }) => at));
      const due = this.alarms.filter(({ at }) => at === this.time);
      this.alarms = this.alarms.filter(({ at }) => at !== this.time);
      for (const { ring } of due) ring();
      await settle();
    }
  }
}

/** Lets everything that can run now do so before the clock moves. */
function settle(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}
