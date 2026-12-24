import { expect, it } from 'vitest';
import { firstDesign } from '../blueprints/ticket-sale/design.ts';
import { openingNight } from '../blueprints/ticket-sale/evening.ts';
import { reportOn } from '../blueprints/ticket-sale/report.ts';
import type { TargetId } from '../blueprints/ticket-sale/targets.ts';
import { seatCount } from '../blueprints/ticket-sale/evening.ts';
import { loadIncident } from '../incidents/loadIncident.ts';
import { incidentId, orderId, orderLogs } from './orderLogs.ts';
import { oneServer, seats, twelveServers } from './ticketRuns.ts';

it('shows every line the incident has about the order, word for word', async () => {
  const { logs } = await loadIncident(incidentId);
  expect(orderLogs).toEqual(logs.filter(({ fields }) => fields['order'] === orderId));
});

it.each([oneServer, twelveServers])('shows what the ticket sale does with %o', (run) => {
  const { targets } = reportOn({ ...firstDesign, servers: run.servers }, openingNight);
  const actual = (id: TargetId) => targets.find((target) => target.id === id)?.actual;
  expect(actual('budget')).toBe(run.dollars);
  expect(actual('sells')).toBe(run.ticketsSold);
  expect(actual('answers')).toBeCloseTo(run.poorShare, 2);
  expect(seats).toBe(seatCount);
});
