import { writeFileSync } from 'node:fs';
import { runTwoMornings } from './twoMornings.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, db } = runTwoMornings();
const table = (name: string, columns: string[], orderBy: string) => ({
  name,
  columns,
  rows: db
    .prepare(`SELECT ${columns.join(', ')} FROM ${name} ORDER BY ${orderBy}`)
    .all()
    .map((row) => Object.values(row)),
});

const evidence = {
  logs: lines,
  tables: [
    table(
      'subscriptions',
      ['id', 'customer', 'box', 'neighborhood', 'weekday', 'paused_until'],
      'id',
    ),
    table('packing_list', ['subscription_id', 'day', 'box', 'van'], 'day, subscription_id'),
    table('office_notes', ['subscription_id', 'day', 'note'], 'day, subscription_id'),
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
