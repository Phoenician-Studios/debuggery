import { once } from 'node:events';
import { createServer, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test as base } from '@playwright/test';
import { openLocalDatabase } from './localPlayers.ts';

interface Fixtures {
  /** Stands in for the local database: lists one, and answers a statement with `respond`. */
  serve: (respond: RequestListener) => Promise<string>;
}

const test = base.extend<Fixtures>({
  // Playwright wants the first argument to be a pattern, also when a fixture needs no other.
  // eslint-disable-next-line no-empty-pattern
  serve: async ({}, provide) => {
    const server = createServer();
    await provide(async (respond) => {
      server.on('request', (request, response) => {
        if (request.method === 'POST') respond(request, response);
        else response.end(JSON.stringify({ result: [{ uuid: 'made-up' }] }));
      });
      server.listen(0);
      await once(server, 'listening');
      return `http://localhost:${(server.address() as AddressInfo).port}`;
    });
    server.closeAllConnections();
    server.close();
  },
});

test('names the statement that got no answer', async ({ serve }) => {
  const db = await openLocalDatabase(await serve(() => {}), 100);
  await expect(db('SELECT 1')).rejects.toThrow('no answer within 100 ms to: SELECT 1');
});

test('names the statement whose answer never ended', async ({ serve }) => {
  const db = await openLocalDatabase(await serve((_, response) => response.write('{')), 100);
  await expect(db('SELECT 1')).rejects.toThrow('no answer within 100 ms to: SELECT 1');
});

test('passes on what the database says is wrong', async ({ serve }) => {
  const url = await serve((_, response) => response.writeHead(500).end('no such table: player'));
  const db = await openLocalDatabase(url);
  await expect(db('SELECT * FROM player')).rejects.toThrow('answered 500: no such table: player');
});
