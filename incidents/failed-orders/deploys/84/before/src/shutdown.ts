import type { Server } from 'node:http';
import type { Log } from './log.ts';

/** The part of Node's `process` that a server needs to stop. */
export interface ServerProcess {
  once(signal: 'SIGTERM', listener: () => void): unknown;
  exit(code: number): void;
}

export interface Running {
  server: Server;
  process: ServerProcess;
  log: Log;
}

/** Stops a server as soon as the platform asks for it. */
export function stopOnSignal({ process, log }: Running): void {
  process.once('SIGTERM', () => {
    log.info('SIGTERM received, stopping');
    process.exit(0);
  });
}
