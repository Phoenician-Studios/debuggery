import type { Clock } from '../src/clock.ts';
import type { Traffic } from './traffic.ts';

interface Alarm {
  at: number;
  ring: () => void;
}

/**
 * A clock that jumps straight to the next thing due, so two days take a few seconds to run. It
 * stands still while something is on its way through a connection. That's why the speed of the
 * computer makes no difference.
 */
export class SimulatedClock implements Clock {
  private time: number;
  private alarms: Alarm[] = [];
  private readonly traffic: Traffic;

  constructor(start: string, traffic: Traffic) {
    this.time = Date.parse(start);
    this.traffic = traffic;
  }

  now(): Date {
    return new Date(this.time);
  }

  sleep(ms: number): Promise<void> {
    return new Promise((resolve) => this.at(this.time + ms, resolve));
  }

  at(moment: string | number, work: () => void): void {
    this.alarms.push({ at: new Date(moment).getTime(), ring: work });
  }

  /** Runs until nothing is due anymore. Work that waits forever is left waiting. */
  async finish(): Promise<void> {
    await this.traffic.settle();
    while (this.alarms.length > 0) {
      this.time = Math.min(...this.alarms.map(({ at }) => at));
      const due = this.alarms.filter(({ at }) => at === this.time);
      this.alarms = this.alarms.filter(({ at }) => at !== this.time);
      for (const { ring } of due) ring();
      await this.traffic.settle();
    }
  }
}
