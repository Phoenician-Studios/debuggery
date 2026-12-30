import { writeFileSync } from 'node:fs';
import { dailyUsage } from '../src/usageReport.ts';
import { runOneWeek } from './oneWeek.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, db } = await runOneWeek();
const usage = dailyUsage(db);

const evidence = {
  // The whole week is thousands of lines. This is the evening of the deploys.
  logs: lines.filter(({ at }) => at >= '2026-11-17T17:00' && at < '2026-11-17T18:35'),
  tables: [
    {
      name: 'daily_usage',
      columns: Object.keys(usage[0] ?? {}),
      rows: usage.map((row) => Object.values(row)),
    },
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
