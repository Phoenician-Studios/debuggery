import { writeFileSync } from 'node:fs';
import { runEvening } from './evening.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, db, charges } = await runEvening();
const rowsOf = (sql: string) =>
  db
    .prepare(sql)
    .all()
    .map((row) => Object.values(row));

const evidence = {
  logs: lines,
  tables: [
    {
      name: 'orders',
      columns: ['id', 'customer', 'item', 'total_cents', 'status', 'charge_id'],
      rows: rowsOf('SELECT id, customer, item, total_cents, status, charge_id FROM orders'),
    },
    {
      name: 'receipts',
      columns: ['order_id', 'subject', 'sent_at'],
      rows: rowsOf('SELECT order_id, subject, sent_at FROM receipts'),
    },
    {
      name: 'charges',
      columns: ['id', 'order_id', 'amount_cents', 'idempotency_key', 'charged_at'],
      rows: charges.map((charge) => [
        charge.id,
        charge.orderId,
        charge.amountCents,
        charge.idempotencyKey,
        charge.at,
      ]),
    },
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
