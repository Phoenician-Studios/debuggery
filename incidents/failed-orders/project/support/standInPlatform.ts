import { EventEmitter } from 'node:events';
import type { Server } from 'node:http';
import type { Clock } from '../src/clock.ts';
import type { Order } from '../src/orders.ts';
import { platform } from '../src/platform.ts';
import type { ServerProcess } from '../src/shutdown.ts';
import { ReachableServer, type Reply } from './reachableServer.ts';
import type { SimulatedClock } from './simulatedClock.ts';
import type { Traffic } from './traffic.ts';

/** Most of it is copying the image to the machine. */
const processStartsInMs = 12_000;
/** The load balancer gets every change to its list this much later. */
const listIsBehindMs = 10_000;
/** What the platform reports for a process that it had to end with SIGKILL: 128 + signal 9. */
const killed = 137;

/** What a server's code can see of the world around it. */
export interface Surroundings {
  name: string;
  process: ServerProcess;
  clock: Clock;
}

/** One server, from its start until its process ends. */
export interface ServerRun {
  name: string;
  startedAt: string;
  toldToStopAt: string | null;
  stoppedAt: string | null;
  exitCode: number | null;
}

interface RunningServer extends ServerRun {
  signals: EventEmitter;
  connections: ReachableServer;
}

/** What the load balancer writes down about an order. */
export interface BalancerLine extends Reply {
  at: string;
  order: string;
  server: string;
}

export interface PlatformDeps {
  clock: SimulatedClock;
  traffic: Traffic;
  createServer: (surroundings: Surroundings) => Server;
}

/**
 * The platform that runs our servers, and its load balancer. Like Kubernetes, it sends SIGTERM and
 * changes the load balancer's list at the same moment, and doesn't wait for one before the other.
 */
export class StandInPlatform {
  readonly balancerRecord: BalancerLine[] = [];
  private readonly deps: PlatformDeps;
  private readonly servers: RunningServer[] = [];
  private list: RunningServer[] = [];
  private turn = 0;

  constructor(deps: PlatformDeps) {
    this.deps = deps;
  }

  get runs(): readonly ServerRun[] {
    return this.servers;
  }

  /** Replaces the servers one at a time. The first release has nothing to replace. */
  async release(version: string): Promise<void> {
    const old = this.servers.filter(({ toldToStopAt }) => !toldToStopAt);
    for (let index = 0; index < platform.servers; index += 1) {
      await this.start(`shop-${version}${'abc'[index]}`);
      const next = old[index];
      if (next) this.stop(next);
      this.updateList();
    }
  }

  /** The load balancer gives each order to the next server on its list, and doesn't try another. */
  async order(order: Order): Promise<void> {
    const at = this.deps.clock.now().toISOString();
    const server = this.list[this.turn++ % this.list.length];
    if (!server) throw new Error('There is no server to take the order');
    const reply = await server.connections.send('POST', '/orders', JSON.stringify(order));
    this.balancerRecord.push({ at, order: order.id, server: server.name, ...reply });
  }

  /** Tells every server to stop, without starting new ones. */
  stopAll(): void {
    for (const server of this.servers) this.stop(server);
  }

  private async start(name: string): Promise<void> {
    const { clock, traffic, createServer } = this.deps;
    const signals = new EventEmitter();
    const startedAt = clock.now().toISOString();
    await clock.sleep(processStartsInMs);

    const isRunning = () => !server.stoppedAt;
    const http = createServer({
      name,
      clock: {
        now: () => clock.now(),
        // A process that has ended never gets to what it was waiting for.
        sleep: (ms) =>
          new Promise((resolve) => void clock.sleep(ms).then(() => isRunning() && resolve())),
      },
      process: {
        once: (signal, listener) => signals.once(signal, listener),
        exit: (code) => this.end(server, code),
      },
    });
    const server: RunningServer = {
      name,
      startedAt,
      toldToStopAt: null,
      stoppedAt: null,
      exitCode: null,
      signals,
      connections: new ReachableServer(http, traffic),
    };
    this.servers.push(server);
    await server.connections.listen();
    while ((await server.connections.send('GET', '/ready')).status !== 200) {
      await clock.sleep(platform.readyCheckEveryMs);
    }
  }

  private stop(server: RunningServer): void {
    const { clock } = this.deps;
    server.toldToStopAt = clock.now().toISOString();
    void clock.sleep(platform.gracePeriodMs).then(() => this.end(server, killed));
    server.signals.emit('SIGTERM');
  }

  private end(server: RunningServer, exitCode: number): void {
    if (server.stoppedAt) return;
    server.stoppedAt = this.deps.clock.now().toISOString();
    server.exitCode = exitCode;
    server.connections.cut();
  }

  private updateList(): void {
    const list = this.servers.filter(({ toldToStopAt }) => !toldToStopAt);
    void this.deps.clock.sleep(listIsBehindMs).then(() => (this.list = list));
  }
}
