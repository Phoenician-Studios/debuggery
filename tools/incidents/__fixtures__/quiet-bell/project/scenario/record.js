import { writeFileSync } from 'node:fs';
import { shouldRing } from '../src/bell.js';

const at = '2026-01-05T09:00:00.000Z';
const evidence = {
  logs: [
    { at, level: 'info', message: 'visitor', fields: { count: 3, rang: String(shouldRing(3)) } },
  ],
  tables: [{ name: 'visits', columns: ['count'], rows: [[3]] }],
};
writeFileSync(String(process.argv[2]), JSON.stringify(evidence));
