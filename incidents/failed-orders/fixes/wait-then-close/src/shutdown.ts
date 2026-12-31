import type { Server } from 'node:http';
import type { Clock } from './clock.ts';
import type { Log } from './log.ts';

/** The part of Node's `process` that a server needs to stop. */
export interface ServerProcess {
  once(signal: 'SIGTERM', listener: () => void): unknown;
  exit(code: number): void;
}

export interface Running {
  server: Server;
  process: ServerProcess;
  clock: Clock;
  log: Log;
}

/**
 * How long a server goes on taking orders after the signal. The load balancer needed up to 10
 * seconds to take it off its list when we measured it, and this leaves some room.
 */
const keepTakingOrdersMs = 15_000;

/** Stops a server without interrupting an order that it's working on. */
export function stopOnSignal({ server, process, clock, log }: Running): void {
  const end = () => {
    log.info('no open orders left, stopping');
    process.exit(0);
  };
  process.once('SIGTERM', async () => {
    log.info('SIGTERM received, still taking orders');
    await clock.sleep(keepTakingOrdersMs);
    server.close(end);
  });
}
