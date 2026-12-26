import { expect, it } from 'vitest';
import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { incidents } from '../incidents/catalog.ts';
import { interviews } from '../interviews/catalog.ts';
import { lessons } from '../lessons/catalog.ts';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';
import { waysIn } from './waysIn.ts';

it('gives an example that exists for every section', () => {
  const catalogs = [levels, incidents, reviews, problems, blueprints, lessons, interviews];
  expect(waysIn).toHaveLength(catalogs.length);
  waysIn.forEach(({ example }, index) => {
    expect(catalogs[index]?.map(({ title }) => title)).toContain(example);
  });
});
