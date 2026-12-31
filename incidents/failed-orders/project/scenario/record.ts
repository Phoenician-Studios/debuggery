import { writeFileSync } from 'node:fs';
import { runTwoDays } from './twoDays.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, balancerRecord, platform } = await runTwoDays();
const failed = balancerRecord.filter(({ status }) => status !== 201);

/** Thousands of orders went well. The log keeps those from the seconds around a failed one. */
const nearbyMs = 15_000;
const isNearFailure = (at: string) =>
  failed.some((order) => Math.abs(Date.parse(at) - Date.parse(order.at)) <= nearbyMs);
const nearby = new Set(
  balancerRecord.filter(({ at }) => isNearFailure(at)).map(({ order }) => order),
);

const hourOf = (at: string) => `${at.slice(0, 13)}:00:00.000Z`;
const hours = [...new Set(balancerRecord.map(({ at }) => hourOf(at)))].sort();
const countIn = (hour: string, orders: typeof balancerRecord) =>
  orders.filter(({ at }) => hourOf(at) === hour).length;

const evidence = {
  logs: lines.filter(
    ({ at, fields: { order } }) => at >= '2026-12-14' && (!order || nearby.has(String(order))),
  ),
  tables: [
    {
      name: 'failed_orders',
      columns: ['sent_at', 'order_id', 'server', 'error'],
      rows: failed.map(({ at, order, server, text }) => [at, order, server, text]),
    },
    {
      name: 'servers',
      columns: ['server', 'told_to_stop_at', 'stopped_at', 'exit_code', 'started_at'],
      rows: platform.runs.map((run) => [
        run.name,
        run.toldToStopAt,
        run.stoppedAt,
        run.exitCode,
        run.startedAt,
      ]),
    },
    {
      name: 'orders_by_hour',
      columns: ['hour', 'orders', 'failed'],
      rows: hours.map((hour) => [hour, countIn(hour, balancerRecord), countIn(hour, failed)]),
    },
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
