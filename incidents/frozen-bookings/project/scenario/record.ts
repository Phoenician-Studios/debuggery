import { writeFileSync } from 'node:fs';
import { runOneWeek } from './oneWeek.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, db } = await runOneWeek();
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
    table('daily_visits', ['day', 'page_views'], 'day'),
    table('bookings', ['id', 'court', 'slot', 'member', 'booked_at'], 'id'),
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
