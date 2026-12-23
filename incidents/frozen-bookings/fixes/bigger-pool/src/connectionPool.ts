import type { Clock } from './clock.ts';
import type { Log } from './log.ts';

export type Row = Record<string, unknown>;

export interface Connection {
  query(sql: string, ...values: (string | number)[]): Promise<Row[]>;
}

export interface PoolDeps {
  connect: () => Connection;
  clock: Clock;
  log: Log;
  size?: number;
}

/** Opening a connection to the database is slow, so we open a few and take turns with them. */
export class ConnectionPool {
  private readonly clock: Clock;
  private readonly log: Log;
  private readonly unused: Connection[];
  private readonly waiting: ((connection: Connection) => void)[] = [];

  constructor({ connect, clock, log, size = 50 }: PoolDeps) {
    this.clock = clock;
    this.log = log;
    this.unused = Array.from({ length: size }, connect);
  }

  get free(): number {
    return this.unused.length;
  }

  /** Waits for a connection if they're all in use. Whoever takes one has to give it back. */
  async take(): Promise<Connection> {
    const connection = this.unused.pop();
    if (connection) return connection;

    const since = this.clock.now().getTime();
    const next = new Promise<Connection>((resolve) => this.waiting.push(resolve));
    this.log.warn('no free connection, waiting', { waiting: this.waiting.length });
    const given = await next;
    this.log.info('got a connection', { waited_ms: this.clock.now().getTime() - since });
    return given;
  }

  giveBack(connection: Connection): void {
    const next = this.waiting.shift();
    if (next) next(connection);
    else this.unused.push(connection);
  }
}
