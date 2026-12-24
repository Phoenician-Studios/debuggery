import { Simulation } from '../../blueprints/engine/simulation.ts';
import { Station } from '../../blueprints/engine/station.ts';

export interface PoolSettings {
  requestsPerSecond: number;
  poolSize: number;
  /** Whether a request keeps its connection while it calls another company. */
  callsInside: boolean;
}

export const limits = {
  requestsPerSecond: { min: 1, max: 200 },
  // PostgreSQL's own limit, unless someone raises it.
  poolSize: { min: 1, max: 100 },
};

export const querySeconds = 0.05;
export const callSeconds = 2;
/** A request that gets no connection for this long fails. */
export const patienceSeconds = 3;
export const playedSeconds = 60;
/** Long enough before the end that the pool looks the way it will from there on. */
const settledAtSeconds = 50;

export interface PoolReport {
  requests: number;
  /** Requests that got no connection in time. */
  failed: number;
  /** How things stood in the last ten seconds, on average. */
  inUse: number;
  querying: number;
  waiting: number;
}

/** How long a request keeps its connection. */
export const holdSeconds = ({ callsInside }: PoolSettings) =>
  callsInside ? querySeconds + callSeconds : querySeconds;

/** Little's law: arrivals a second × seconds each one stays = how many are there at once. */
export const connectionsNeeded = (settings: PoolSettings) =>
  settings.requestsPerSecond * holdSeconds(settings);

/** Plays a minute of evenly spaced requests against one pool. */
export function playPool(settings: PoolSettings): PoolReport {
  const { requestsPerSecond, poolSize, callsInside } = settings;
  const simulation = new Simulation();
  const pool = new Station(simulation, poolSize);
  let failed = 0;
  let querying = 0;
  let waiting = 0;

  const useConnection = () => {
    querying += 1;
    simulation.after(querySeconds, () => {
      querying -= 1;
      if (callsInside) simulation.after(callSeconds, () => pool.leave());
      else pool.leave();
    });
  };

  const askForConnection = () => {
    let state: 'waiting' | 'served' | 'gone' = 'waiting';
    waiting += 1;
    simulation.after(patienceSeconds, () => {
      if (state !== 'waiting') return;
      state = 'gone';
      waiting -= 1;
      failed += 1;
    });
    pool.enter(() => {
      if (state === 'gone') return pool.leave();
      state = 'served';
      waiting -= 1;
      return useConnection();
    });
  };

  // A call that doesn't need the connection happens before anyone asks for one.
  const secondsBeforeAsking = callsInside ? 0 : callSeconds;
  const requests = requestsPerSecond * playedSeconds;
  for (let request = 0; request < requests; request += 1) {
    simulation.after(request / requestsPerSecond + secondsBeforeAsking, askForConnection);
  }

  const looks: Pick<PoolReport, 'inUse' | 'querying' | 'waiting'>[] = [];
  // A step that doesn't divide a second evenly, so it doesn't always look at the same point.
  for (let at = settledAtSeconds; at < playedSeconds; at += 0.13) {
    simulation.runUntil(at);
    looks.push({ inUse: pool.busy, querying, waiting });
  }
  // Until the last request has a connection or has given up.
  simulation.runUntil(playedSeconds + secondsBeforeAsking + patienceSeconds);

  const average = (key: 'inUse' | 'querying' | 'waiting') =>
    looks.reduce((total, look) => total + look[key], 0) / looks.length;
  return {
    requests,
    failed,
    inUse: average('inUse'),
    querying: average('querying'),
    waiting: average('waiting'),
  };
}
