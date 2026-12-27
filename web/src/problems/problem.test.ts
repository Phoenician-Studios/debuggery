import { expect, it } from 'vitest';
import { allPassed } from '../runner/project.ts';
import { runQueryInPlace } from '../runner/sql/runQueryInPlace.ts';
import { projectFor } from './problem.ts';

const visibleTest =
  '-- test: finds the only row\ninsert into t values (7);\n-- expect:\n--  id\n-- ----\n--  7';
const hiddenTest = '-- test: finds no rows\n-- expect:\n--  id\n-- ----';

it('makes a project in SQL out of a query, its tables and both sets of tests', async () => {
  const project = projectFor(
    { language: 'sql', tables: 'create table t (id int);', visibleTest, hiddenTest },
    'select id from t',
  );
  const result = await runQueryInPlace(project);
  expect(result.tests.map(({ name }) => name)).toEqual(['finds the only row', 'finds no rows']);
  expect(allPassed(result)).toBe(true);
});
