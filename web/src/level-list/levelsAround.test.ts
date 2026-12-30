import { expect, it } from 'vitest';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies } from '../galaxy/galaxies.ts';
import { required } from '../test/required.ts';
import { levels } from '../catalog/levels.ts';
import { levelsAround } from './levelsAround.ts';
import { galaxyHref, levelListHref, universeHref } from '../addresses/hrefs.ts';

const chart = chartGalaxies(chartedGalaxies, levels);
const inJava = levels.filter(({ language }) => language === 'java');
const [first, second, third] = inJava.map(({ id }) => id);
const levelId = required(second, 'a second Java Level');
const filtered = {
  href: '/#/bugs?language=java',
  levelIds: [required(third, 'a third Java Level'), levelId, required(first, 'a Java Level')],
};
const ids = (items: readonly { id: string }[]) => items.map(({ id }) => id);

it('goes through the galaxy, in the order of the list beside the map', () => {
  const around = levelsAround(levelId, chart, undefined);
  expect(around).toMatchObject({ name: 'Java', href: galaxyHref('java') });
  const beside = chart.filter(({ galaxy }) => galaxy.id === 'java');
  expect(ids(around.items)).toEqual(
    beside.flatMap(({ stars }) => stars.map(({ level }) => level.id)),
  );
  expect(ids(around.items).toSorted()).toEqual(ids(inJava).toSorted());
});

it('goes through a filtered list as it was shown', () => {
  const around = levelsAround(levelId, chart, filtered);
  expect(around).toMatchObject({ name: 'Filtered bugs', href: filtered.href });
  expect(ids(around.items)).toEqual(filtered.levelIds);
});

it('goes through every Level when the list had no filters', () => {
  const everything = { href: levelListHref, levelIds: ids(levels) };
  expect(levelsAround(levelId, chart, everything)).toEqual({
    name: 'All bugs',
    href: levelListHref,
    items: levels,
  });
});

it('goes through every Level from one the filters leave out, and still leads back to them', () => {
  const python = required(
    levels.find(({ language }) => language === 'python'),
    'a Python Level',
  );
  expect(levelsAround(python.id, chart, filtered)).toEqual({
    name: 'All bugs',
    href: filtered.href,
    items: levels,
  });
});

it('leads to the map from a Level that no galaxy holds', () => {
  expect(levelsAround(levelId, [], undefined)).toEqual({
    name: 'All galaxies',
    href: universeHref,
    items: levels,
  });
});
