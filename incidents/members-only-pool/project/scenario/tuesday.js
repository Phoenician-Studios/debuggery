import { loadSettings } from '../src/settings.js';
import { openTestPool } from '../support/testPool.js';

const requests = [
  ['11:42:18', { lane: 2, hour: '17:00' }],
  ['12:15:40', { lane: 1, hour: '18:00', card: 'M-240' }],
  ['12:58:03', { lane: 4, hour: '17:00' }],
  ['13:21:55', { lane: 2, hour: '18:00' }],
  ['14:06:12', { lane: 3, hour: '18:00' }],
  ['14:11:37', { lane: 5, hour: '19:00', card: 'M-118' }],
  ['14:19:20', { lane: 6, hour: '17:00' }],
  ['14:20:02', { lane: 6, hour: '18:00' }],
  ['14:33:49', { lane: 1, hour: '20:00', card: 'M-240' }],
  ['14:41:08', { lane: 3, hour: '19:00' }],
  ['14:55:31', { lane: 2, hour: '20:00' }],
];

/** Tuesday from the morning's deploy until the front desk calls. */
export function runTuesday() {
  const pool = openTestPool();
  const live = loadSettings(new URL('../settings/live.env', import.meta.url));
  const before = { ...live };
  delete before.MEMBERS_ONLY;

  pool.moveTo('2026-12-08T11:30:05Z');
  let desk = pool.start(before, 61);
  let isUpdated = false;
  let number = 801;
  for (const [time, wish] of requests) {
    if (!isUpdated && time > '14:00:04') {
      pool.moveTo('2026-12-08T14:00:04Z');
      desk = pool.start(live, 62);
      isUpdated = true;
    }
    pool.moveTo(`2026-12-08T${time}Z`);
    desk.book({ id: `R-${number++}`, ...wish });
  }
  return pool;
}
