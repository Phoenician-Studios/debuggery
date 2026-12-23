import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { openShop } from '../src/shop.ts';
import type { LogFields } from '../src/log.ts';
import { FakeProvider } from './fakeProvider.ts';
import { SimulatedClock } from './simulatedClock.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'warn';
  message: string;
  fields: LogFields;
}

/** The whole shop on an empty database, with a clock and a payment provider we control. */
export function openTestShop(start = '2026-11-12T18:30:00Z') {
  const clock = new SimulatedClock(start);
  const provider = new FakeProvider(clock);
  const db = new DatabaseSync(':memory:');
  const lines: LogLine[] = [];
  const write = (level: LogLine['level']) => (message: string, fields: LogFields) =>
    void lines.push({ at: clock.now().toISOString(), level, message, fields });

  let keys = 0;
  const shop = openShop({
    db,
    provider,
    clock,
    log: { info: write('info'), warn: write('warn') },
    newKey: () => randomLookingKey((keys += 1)),
  });
  provider.onCharge = (notice) => shop.webhooks.receive(notice);
  return { ...shop, clock, provider, db, lines };
}

/** Different every time like a real key, but the same from one run to the next. */
function randomLookingKey(count: number): string {
  return `key_${createHash('sha256').update(String(count)).digest('hex').slice(0, 8)}`;
}
