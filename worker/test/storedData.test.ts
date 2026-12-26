import { env } from 'cloudflare:workers';
import { expect, it } from 'vitest';
import {
  crashColumns,
  feedbackColumns,
  playCountColumns,
  storedData,
  supportTicketColumns,
} from '../../shared/storedData.ts';

it('knows every column of the database, so the privacy page can cover it', async () => {
  const { results } = await env.DB.prepare(
    `SELECT tables.name || '.' || columns.name AS name
     FROM sqlite_schema AS tables, pragma_table_info(tables.name) AS columns
     WHERE tables.type = 'table' AND tables.name NOT LIKE 'sqlite_%'
       AND tables.name NOT LIKE '_cf_%' AND tables.name <> 'd1_migrations'`,
  ).all<{ name: string }>();

  expect(results.map(({ name }) => name).sort()).toEqual(
    [
      ...storedData.flatMap(({ columns }) => [...columns]),
      ...feedbackColumns,
      ...supportTicketColumns,
      ...playCountColumns,
      ...crashColumns,
    ].sort(),
  );
});
