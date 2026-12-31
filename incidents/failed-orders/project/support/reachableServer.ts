import { request, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { Socket } from 'node:net';
import type { Traffic } from './traffic.ts';

export interface Reply {
  status: number;
  text: string;
}

const host = '127.0.0.1';
const idHeader = 'x-request-id';
/** Below the ports that operating systems hand out by themselves, so nothing else gets the same one. */
const [firstPort, lastPort] = [20_000, 32_000];
const usedPorts = new Set<number>();

/** What a load balancer writes down when it gets no response from a server. */
const reasons: Record<string, string> = {
  ECONNREFUSED: 'connection refused',
  ECONNRESET: 'connection closed before a response',
};

/**
 * An HTTP server on this computer and the real connections to it. `traffic` hears about
 * everything that is on its way in either direction.
 */
export class ReachableServer {
  private readonly http: Server;
  private readonly traffic: Traffic;
  private readonly open = new Map<Socket, unknown>();
  private port = 0;
  private requests = 0;

  constructor(http: Server, traffic: Traffic) {
    this.http = http;
    this.traffic = traffic;
    http.on('request', (incoming, response) => this.follow(incoming, response));
    // One that still runs when everything is done shouldn't keep the process alive.
    http.unref();
  }

  /** Starts to accept connections, on a port that no other server has had. */
  async listen(): Promise<void> {
    this.traffic.moves(this);
    do this.port = firstPort + Math.floor(Math.random() * (lastPort - firstPort));
    while (usedPorts.has(this.port) || !(await this.accepts(this.port)));
    usedPorts.add(this.port);
    this.traffic.rests(this);
  }

  /** Sends a request over a connection of its own. Status 502 means that no response came back. */
  send(method: 'GET' | 'POST', path: string, body?: string): Promise<Reply> {
    const { traffic, port } = this;
    const id = `${port}/${(this.requests += 1)}`;
    traffic.moves(id);
    return new Promise<Reply>((resolve) => {
      const outgoing = request({
        host,
        port,
        method,
        path,
        agent: false,
        headers: { [idHeader]: id },
      });
      outgoing.on('response', (response) => {
        let text = '';
        response.setEncoding('utf8').on('data', (part: string) => (text += part));
        response.on('close', () => resolve({ status: response.statusCode ?? 502, text }));
      });
      outgoing.on('error', ({ code = '' }: NodeJS.ErrnoException) =>
        resolve({ status: 502, text: reasons[code] ?? code }),
      );
      outgoing.end(body);
    }).finally(() => traffic.rests(id));
  }

  /** Cuts every connection, as the operating system does when a process ends. */
  cut(): void {
    for (const [socket, id] of this.open) {
      this.traffic.moves(socket);
      this.traffic.moves(id);
    }
    this.http.close();
    this.http.closeAllConnections();
  }

  /** A request is on its way until the server has all of it, and again once there's a response. */
  private follow(incoming: IncomingMessage, response: ServerResponse): void {
    const { traffic, open } = this;
    const { socket } = incoming;
    const id = incoming.headers[idHeader];
    open.set(socket, id);
    socket.once('close', () => {
      open.delete(socket);
      traffic.rests(socket);
    });
    incoming.once('end', () => traffic.rests(id));
    response.once('finish', () => {
      traffic.moves(id);
      traffic.moves(socket);
    });
  }

  private accepts(port: number): Promise<boolean> {
    const { http } = this;
    return new Promise((resolve, reject) => {
      const onError = (error: NodeJS.ErrnoException) =>
        error.code === 'EADDRINUSE' ? resolve(false) : reject(error);
      http.once('error', onError);
      http.listen(port, host, () => {
        http.off('error', onError);
        resolve(true);
      });
    });
  }
}
