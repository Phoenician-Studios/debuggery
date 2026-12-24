import { writeFileSync } from 'node:fs';
import { stopPostgres } from '../support/testDatabase.ts';
import { airport, elmRoad, runFourYears } from './fourYears.ts';

const [outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('Say where to write the evidence');

const { db, lines, pages, pageTimes } = await runFourYears();
const logs = [...lines];

/** Opens a page once more and keeps the query it ran, with PostgreSQL's plan for it. */
async function planOf(name: string, open: () => Promise<unknown>) {
  await open();
  const { sql, values } = db.lastRead;
  const query = sql
    .replaceAll(/^ {7}/gm, '')
    .replaceAll(/\$(\d)/g, (_, position) => literal(values[Number(position) - 1]));
  return { name, query, text: await db.explainLastRead() };
}

const literal = (value: unknown) => (typeof value === 'string' ? `'${value}'` : String(value));

const siteColumns = ['id', 'name', 'opened_on', 'sessions'];
const sites = await db.query<Record<string, string | number>>(
  `select sites.id, name, opened_on::text, count(*)::integer as sessions
   from sites join charging_sessions on site_id = sites.id
   group by sites.id order by sites.id`,
);

const evidence = {
  logs,
  tables: [
    {
      name: 'sites',
      columns: siteColumns,
      rows: sites.map((site) => siteColumns.map((column) => site[column])),
    },
    {
      name: 'today_page_times',
      columns: ['measured_at', 'site', 'cars', 'ms'],
      rows: pageTimes.map(({ measuredAt, site, cars, ms }) => [measuredAt, site, cars, ms]),
    },
  ],
  plans: [
    await planOf('Today at Elm Road', () => pages.today(elmRoad)),
    await planOf('Today at Airport', () => pages.today(airport)),
    await planOf('Month at Elm Road', () => pages.month(elmRoad)),
  ],
};
writeFileSync(outputPath, JSON.stringify(evidence));
await stopPostgres();
