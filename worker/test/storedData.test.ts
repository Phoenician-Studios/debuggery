import { env } from 'cloudflare:workers';
import { expect, it } from 'vitest';
import {
  crashColumns,
  playCountColumns,
  storedData,
  storedFeedback,
} from '../../shared/storedData.ts';

it('lists every column of the database on the privacy page', async () => {
  const { results } = await env.DB.prepare(
    `SELECT tables.name || '.' || columns.name AS name
     FROM sqlite_schema AS tables, pragma_table_info(tables.name) AS columns
     WHERE tables.type = 'table' AND tables.name NOT LIKE 'sqlite_%'
       AND tables.name NOT LIKE '_cf_%' AND tables.name <> 'd1_migrations'`,
  ).all<{ name: string }>();

  expect(results.map(({ name }) => name).sort()).toEqual(
    [
      ...[...storedData, ...storedFeedback].flatMap(({ columns }) => [...columns]),
      ...playCountColumns,
      ...crashColumns,
    ].sort(),
  );
});
