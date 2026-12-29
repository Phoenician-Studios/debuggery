import { expect, it } from 'vitest';
import { recordings } from '../test/recordings.ts';
import { publicNames } from './publicNames.ts';

const ids = recordings.map(({ id }) => id);

it('has a public name for every Level, and for nothing else', () => {
  expect(Object.keys(publicNames).toSorted()).toEqual(ids.toSorted());
});

it('gives no two Levels the same name, and none the id of another', () => {
  const names = Object.values(publicNames);
  expect(new Set(names).size).toBe(names.length);
  const taken = Object.entries(publicNames).filter(
    ([id, name]) => name !== id && ids.includes(name),
  );
  expect(taken).toEqual([]);
});

/** Topics that say what a Level's app does. They don't give its bug away. */
const businessTopics = ['billing'];

const wordsOf = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/);

it.each(recordings)('gives nothing away in the public name of $id', (level) => {
  const topics = level.topics.filter((topic) => !businessTopics.includes(topic));
  const answer = [...topics, ...level.concepts, level.pattern?.name ?? ''].flatMap(wordsOf);
  const given = wordsOf(publicNames[level.id] ?? '').filter((word) => answer.includes(word));
  expect(given).toEqual([]);
});
