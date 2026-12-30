import { expect, it } from 'vitest';
import { blueprints } from '../catalog/blueprints.ts';
import { incidents } from '../catalog/incidents.ts';
import { interviews } from '../catalog/interviews.ts';
import { lessons } from '../catalog/lessons.ts';
import { levels } from '../catalog/levels.ts';
import { problems } from '../catalog/problems.ts';
import { reviews } from '../catalog/reviews.ts';
import { waysIn } from './waysIn.ts';

it('gives an example that exists for every section', () => {
  const catalogs = [levels, incidents, reviews, problems, blueprints, lessons, interviews];
  expect(waysIn).toHaveLength(catalogs.length);
  waysIn.forEach(({ example }, index) => {
    expect(catalogs[index]?.map(({ title }) => title)).toContain(example);
  });
});
