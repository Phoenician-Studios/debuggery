import type { Simulation } from '../../simulation/simulation.ts';
import { Station } from '../../simulation/station.ts';
import { requestsPerServer, timings } from './timings.ts';

/** A server turns people away when this many are already waiting for it. */
const longestLine = 200;

/** How a request ended for whoever sent it. Work can still finish after they gave up. */
export type Ending = 'answered' | 'gave up' | 'turned away';

/** The web servers. The load balancer spreads requests evenly, so they share one line. */
export class LinkServers {
  requests = 0;
  /** Requests that failed, or were too slow to feel right. */
  poorRequests = 0;
  /** How long each request took, in seconds. One that failed counts as the longest anyone waits. */
  readonly answerTimes: number[] = [];
  readonly station: Station;
  readonly #simulation: Simulation;
  readonly #longestLine: number;

  constructor(simulation: Simulation, count: number) {
    this.#simulation = simulation;
    this.station = new Station(simulation, count * requestsPerServer);
    this.#longestLine = count * longestLine;
  }

  /** Sends one request. `work` has to call `reply` once, and keeps its place until then. */
  ask(work: (reply: () => void) => void, onEnd: (ending: Ending, took: number) => void): void {
    const simulation = this.#simulation;
    const sentAt = simulation.now;
    let isOver = false;

    /** Only the first answer or failure counts. */
    const finish = (ending: Ending) => {
      if (isOver) return;
      isOver = true;
      const took = simulation.now - sentAt;
      const isAnswered = ending === 'answered';
      this.requests++;
      this.answerTimes.push(isAnswered ? took : timings.patience);
      if (!isAnswered || took > timings.quickAnswer) this.poorRequests++;
      onEnd(ending, took);
    };

    if (this.station.waiting >= this.#longestLine) {
      simulation.after(0.01, () => finish('turned away'));
      return;
    }
    simulation.after(timings.patience, () => finish('gave up'));
    // The server doesn't know when someone has left, so it does the work either way.
    this.station.enter(() =>
      simulation.after(timings.serverWork, () =>
        work(() => {
          this.station.leave();
          finish('answered');
        }),
      ),
    );
  }
}
