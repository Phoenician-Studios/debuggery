import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { isPlayable } from '../../../shared/plays.ts';
import { progressCatalog } from '../../../tools/progress-catalog/progressCatalog.ts';
import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { incidents } from '../incidents/catalog.ts';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';

it('gives everything that can be played an id the API accepts', () => {
  const catalog = progressCatalog(fileURLToPath(new URL('../../..', import.meta.url)));
  const items = [...levels, ...incidents, ...problems, ...blueprints, ...reviews].map(
    ({ id }) => id,
  );
  expect(items.filter((id) => !isPlayable(id, catalog))).toEqual([]);
});
