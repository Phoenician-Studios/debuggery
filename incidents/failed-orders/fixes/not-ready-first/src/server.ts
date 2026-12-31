import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { json } from 'node:stream/consumers';
import { takeOrder, type Order, type OrderDeps } from './orders.ts';
import { receiptFor } from './receipt.ts';

/** What /ready says. A server that isn't ready gets no new orders. */
export interface Readiness {
  isReady: boolean;
}

/** One of the servers behind the load balancer, which decides who gets the next order. */
export function createShopServer(deps: OrderDeps & { readiness: Readiness }): Server {
  const respond = async (request: IncomingMessage, response: ServerResponse) => {
    if (request.url === '/ready') {
      response.writeHead(deps.readiness.isReady ? 200 : 503).end();
      return;
    }
    const order = (await json(request)) as Order;
    await takeOrder(order, deps);
    response.writeHead(201).end(receiptFor(order));
  };
  return createServer((request, response) => {
    respond(request, response).catch((error: unknown) => {
      deps.log.error('order failed', { error: String(error) });
      response.writeHead(500).end();
    });
  });
}
