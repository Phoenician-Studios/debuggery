import { writeFileSync } from 'node:fs';
import { runTuesday } from './tuesday.js';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { lines, lanes } = runTuesday();
const evidence = {
  logs: lines,
  tables: [
    {
      name: 'bookings',
      columns: ['request', 'lane', 'hour', 'member', 'booked_at'],
      rows: lanes.bookings.map(({ id, lane, hour, isMember, bookedAt }) => [
        id,
        lane,
        hour,
        isMember ? 'yes' : 'no',
        bookedAt,
      ]),
    },
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
