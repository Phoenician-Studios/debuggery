import type { Server } from '../src/server.ts';
import { openTestSportsHall } from '../support/testSportsHall.ts';

/** Until deploy 212. */
const tenConnections = { size: 10 };

/** When the server was started, and with which settings if they weren't the usual ones. */
const starts: [moment: string, settings?: { size: number }][] = [
  ['2026-12-07T06:00:00Z', tenConnections],
  ['2026-12-09T19:05:00Z', tenConnections],
  ['2026-12-10T06:10:00Z'],
  ['2026-12-10T15:20:00Z'],
  ['2026-12-11T06:05:00Z'],
  ['2026-12-11T15:10:00Z'],
  ['2026-12-12T15:25:00Z'],
  ['2026-12-14T11:40:00Z'],
];

/** How many times the booking page was opened, spread evenly between two moments. */
const visits: [from: string, to: string, count: number][] = [
  ['2026-12-07T08:00:00Z', '2026-12-07T21:00:00Z', 61],
  ['2026-12-08T08:00:00Z', '2026-12-08T21:00:00Z', 58],
  ['2026-12-09T08:00:00Z', '2026-12-09T21:00:00Z', 66],
  ['2026-12-10T08:00:00Z', '2026-12-10T21:00:00Z', 118],
  ['2026-12-11T08:00:00Z', '2026-12-11T21:00:00Z', 83],
  ['2026-12-12T09:00:00Z', '2026-12-12T11:00:00Z', 145],
  ['2026-12-12T11:00:00Z', '2026-12-12T21:00:00Z', 72],
  ['2026-12-13T09:00:00Z', '2026-12-13T18:00:00Z', 97],
  ['2026-12-14T08:00:00Z', '2026-12-14T11:40:00Z', 24],
];

const bookings: [moment: string, court: string, slot: string, member: string][] = [
  ['2026-12-07T08:12:40Z', 'court-1', 'Wed 18:00', 'Aisha'],
  ['2026-12-07T09:30:05Z', 'court-1', 'Wed 18:00', 'Bruno'],
  ['2026-12-07T12:04:51Z', 'court-2', 'Wed 18:00', 'Bruno'],
  ['2026-12-07T13:41:17Z', 'court-2', 'Wed 18:00', 'Clara'],
  ['2026-12-07T17:22:36Z', 'court-1', 'Wed 18:00', 'Dario'],
  ['2026-12-07T19:48:02Z', 'court-2', 'Wed 18:00', 'Elif'],
  ['2026-12-08T08:55:29Z', 'court-1', 'Thu 18:00', 'Clara'],
  ['2026-12-08T10:16:44Z', 'court-1', 'Thu 18:00', 'Femke'],
  ['2026-12-08T15:37:08Z', 'court-1', 'Thu 18:00', 'Goran'],
  ['2026-12-08T20:09:53Z', 'court-1', 'Thu 18:00', 'Aisha'],
  ['2026-12-09T09:14:21Z', 'court-2', 'Thu 18:00', 'Dario'],
  ['2026-12-09T11:50:33Z', 'court-2', 'Thu 18:00', 'Elif'],
  ['2026-12-09T16:28:47Z', 'court-1', 'Thu 18:00', 'Bruno'],
  ['2026-12-09T18:31:12Z', 'court-2', 'Thu 18:00', 'Hugo'],
  ['2026-12-10T08:20:15Z', 'court-1', 'Sat 10:00', 'Goran'],
  ['2026-12-10T08:47:58Z', 'court-1', 'Sat 10:00', 'Clara'],
  ['2026-12-10T10:33:20Z', 'court-1', 'Sat 10:00', 'Iris'],
  ['2026-12-10T11:58:09Z', 'court-2', 'Sat 10:00', 'Iris'],
  ['2026-12-10T12:26:41Z', 'court-2', 'Sat 10:00', 'Femke'],
  ['2026-12-10T13:52:30Z', 'court-1', 'Sat 10:00', 'Hugo'],
  ['2026-12-10T14:49:06Z', 'court-2', 'Sat 10:00', 'Aisha'],
  ['2026-12-10T18:15:27Z', 'court-2', 'Sat 10:00', 'Dario'],
  ['2026-12-11T08:09:34Z', 'court-1', 'Sat 11:00', 'Hugo'],
  ['2026-12-11T09:21:50Z', 'court-1', 'Sat 11:00', 'Elif'],
  ['2026-12-11T10:44:13Z', 'court-1', 'Sat 11:00', 'Bruno'],
  ['2026-12-11T12:12:05Z', 'court-2', 'Sat 11:00', 'Bruno'],
  ['2026-12-11T12:59:38Z', 'court-2', 'Sat 11:00', 'Clara'],
  ['2026-12-11T14:03:22Z', 'court-1', 'Sat 11:00', 'Iris'],
  ['2026-12-11T14:41:55Z', 'court-2', 'Sat 11:00', 'Goran'],
  ['2026-12-11T17:36:18Z', 'court-1', 'Sat 11:00', 'Femke'],
  ['2026-12-11T19:20:44Z', 'court-2', 'Sat 11:00', 'Aisha'],
  ['2026-12-12T09:05:10Z', 'court-1', 'Tue 18:00', 'Femke'],
  ['2026-12-12T09:18:32Z', 'court-2', 'Tue 18:00', 'Dario'],
  ['2026-12-12T09:40:27Z', 'court-1', 'Tue 19:00', 'Clara'],
  ['2026-12-12T10:52:49Z', 'court-1', 'Tue 18:00', 'Hugo'],
  ['2026-12-12T13:07:16Z', 'court-2', 'Tue 18:00', 'Elif'],
  ['2026-12-12T14:50:03Z', 'court-1', 'Tue 19:00', 'Bruno'],
  ['2026-12-12T18:24:39Z', 'court-1', 'Tue 18:00', 'Goran'],
  ['2026-12-13T10:11:25Z', 'court-2', 'Tue 19:00', 'Goran'],
  ['2026-12-13T14:35:52Z', 'court-2', 'Tue 19:00', 'Iris'],
  ['2026-12-14T08:19:07Z', 'court-1', 'Tue 18:00', 'Aisha'],
  ['2026-12-14T09:46:31Z', 'court-2', 'Tue 19:00', 'Bruno'],
  ['2026-12-14T11:12:48Z', 'court-1', 'Tue 19:00', 'Femke'],
];

const reports = ['2026-12-11T14:30:00Z', '2026-12-12T14:30:00Z', '2026-12-13T14:30:00Z'];

/** Runs the booking server from one Monday to the next, and starts it again when somebody did. */
export async function runOneWeek() {
  const hall = openTestSportsHall('2026-12-07T05:59:00Z');
  const { clock, startServer } = hall;
  let server: Server;
  for (const [moment, settings] of starts) {
    clock.at(moment, () => (server = startServer(settings)));
  }
  for (const [moment, court, slot, member] of bookings) {
    clock.at(moment, () => void server.book({ court, slot, member }));
  }
  for (const [from, to, count] of visits) {
    const start = Date.parse(from);
    const gap = (Date.parse(to) - start) / count;
    for (let visit = 0; visit < count; visit++) {
      clock.at(start + visit * gap, () => void server.showCourt('court-1'));
    }
  }
  for (const moment of reports) clock.at(moment, () => void server.report());
  await clock.finish();
  return hall;
}
