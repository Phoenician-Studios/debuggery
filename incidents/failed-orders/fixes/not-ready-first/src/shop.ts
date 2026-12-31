import type { Server } from 'node:http';
import type { OrderDeps } from './orders.ts';
import { createShopServer } from './server.ts';
import { stopOnSignal, type ServerProcess } from './shutdown.ts';

export interface ShopDeps extends OrderDeps {
  process: ServerProcess;
}

/** Gets a server ready to run. Whoever calls this says where it listens. */
export function createShop(deps: ShopDeps): Server {
  const readiness = { isReady: true };
  const server = createShopServer({ ...deps, readiness });
  server.once('listening', () => deps.log.info('server started'));
  stopOnSignal({ ...deps, server, readiness });
  return server;
}
