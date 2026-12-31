import type { Server } from 'node:http';
import type { Log } from './log.ts';
import type { Readiness } from './server.ts';

/** The part of Node's `process` that a server needs to stop. */
export interface ServerProcess {
  once(signal: 'SIGTERM', listener: () => void): unknown;
  exit(code: number): void;
}

export interface Running {
  server: Server;
  process: ServerProcess;
  readiness: Readiness;
  log: Log;
}

/** Stops a server without interrupting an order that it's working on. */
export function stopOnSignal({ server, process, readiness, log }: Running): void {
  const end = () => {
    log.info('no open orders left, stopping');
    process.exit(0);
  };
  process.once('SIGTERM', () => {
    readiness.isReady = false;
    log.info('SIGTERM received, finishing open orders');
    server.close(end);
  });
}
