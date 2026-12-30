import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { isPlayable } from '../../../shared/plays.ts';
import { progressCatalog } from '../../../tools/progress-catalog/progressCatalog.ts';
import { blueprints } from '../catalog/blueprints.ts';
import { incidents } from '../catalog/incidents.ts';
import { levels } from '../catalog/levels.ts';
import { problems } from '../catalog/problems.ts';
import { reviews } from '../catalog/reviews.ts';

it('gives everything that can be played an id the API accepts', () => {
  const catalog = progressCatalog(fileURLToPath(new URL('../../..', import.meta.url)));
  const items = [...levels, ...incidents, ...problems, ...blueprints, ...reviews].map(
    ({ id }) => id,
  );
  expect(items.filter((id) => !isPlayable(id, catalog))).toEqual([]);
});
