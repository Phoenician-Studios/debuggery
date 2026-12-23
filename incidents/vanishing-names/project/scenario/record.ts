import { writeFileSync } from 'node:fs';
import { runTwoSaturdays } from './twoSaturdays.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, db } = await runTwoSaturdays();
const table = (name: string, columns: string[]) => ({
  name,
  columns,
  rows: db
    .prepare(`SELECT ${columns.join(', ')} FROM ${name} ORDER BY id`)
    .all()
    .map((row) => Object.values(row)),
});

const evidence = {
  logs: lines,
  tables: [
    table('schedules', ['id', 'version', 'shifts']),
    table('saves', [
      'id',
      'saved_by',
      'version',
      'based_on',
      'morning',
      'lunch',
      'evening',
      'schedule_id',
      'saved_at',
    ]),
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
