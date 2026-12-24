import { writeFileSync } from 'node:fs';
import { runTwoDays } from './twoDays.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, db, queue } = await runTwoDays();
const table = (name: string, columns: string[]) => ({
  name,
  columns,
  rows: db
    .prepare(`SELECT ${columns.join(', ')} FROM ${name} ORDER BY ${columns[0]}`)
    .all()
    .map((row) => Object.values(row)),
});

const evidence = {
  logs: lines,
  tables: [
    table('stock', ['tea', 'counted_monday', 'boxes_now']),
    table('orders', ['id', 'tea', 'boxes', 'placed_at']),
    table('label_sheets', ['order_id', 'labels', 'saved_at']),
    {
      name: 'queue_deliveries',
      columns: ['message', 'order_id', 'delivery', 'given_at', 'confirmed_at'],
      rows: queue.deliveries.map(({ message, orderId, delivery, givenAt, confirmedAt }) => [
        message,
        orderId,
        delivery,
        givenAt,
        confirmedAt,
      ]),
    },
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
