import { TimedOut, type Clock } from '../src/clock.ts';

interface Alarm {
  at: number;
  ring: () => void;
}

/** A clock that jumps straight to the next thing due, so a slow evening takes no time to run. */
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

  withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    return new Promise((resolve, reject) => {
      promise.then(resolve, reject);
      void this.sleep(ms).then(() => reject(new TimedOut(`No response after ${ms} ms`)));
    });
  }

  /** Runs until nothing is waiting, including work that nobody is waiting for anymore. */
  async finish(): Promise<void> {
    await settle();
    while (this.alarms.length > 0) {
      this.alarms.sort((a, b) => a.at - b.at);
      const next = this.alarms.shift();
      if (!next) return;
      this.time = next.at;
      next.ring();
      await settle();
    }
  }
}

/** Lets everything that can run now do so before the clock moves. */
function settle(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}
