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

/** Time for open orders to finish, and for the load balancer to notice. */
const waitBeforeExitMs = 15_000;

/** Stops a server without interrupting an order that it's working on. */
export function stopOnSignal({ server, process, clock, log }: Running): void {
  process.once('SIGTERM', async () => {
    log.info('SIGTERM received, finishing open orders');
    server.close();
    await clock.sleep(waitBeforeExitMs);
    log.info('stopping');
    process.exit(0);
  });
}
