import { expect, it } from 'vitest';
import { noFilters, type LevelFilters } from './filters.ts';
import { findLevels, firstSentence, type ListedLevel } from './findLevels.ts';

const level = (changes: Partial<ListedLevel> & { id: string }): ListedLevel => ({
  title: 'A title',
  language: 'typescript',
  difficulty: 'easy',
  topics: [],
  concepts: ['dates'],
  lessons: [],
  minutes: 5,
  bugReport: 'Something is off.',
  ...changes,
});

const levels = [
  level({ id: 'cart', title: 'The empty cart', language: 'javascript', minutes: 4 }),
  level({ id: 'invoice', concepts: ['security', 'http-apis'], difficulty: 'medium', minutes: 7 }),
  level({ id: 'prints', topics: ['race conditions'], difficulty: 'hard', minutes: 10 }),
  level({ id: 'badge', bugReport: 'The cart badge says NaN.', minutes: 8 }),
];

it.each<[string, Partial<LevelFilters>, string[]]>([
  ['nothing', {}, ['cart', 'invoice', 'prints', 'badge']],
  ['a language', { language: 'javascript' }, ['cart']],
  ['a skill, by its main Concept', { skill: 'security' }, ['invoice']],
  ['a skill that isn’t the main one', { skill: 'backend' }, []],
  ['a difficulty', { difficulty: 'hard' }, ['prints']],
  ['a time, up to and including it', { minutes: '8' }, ['cart', 'invoice', 'badge']],
  ['solved ones, even with 0 points', { progress: 'solved' }, ['invoice']],
  ['unsolved ones', { progress: 'unsolved' }, ['cart', 'prints', 'badge']],
  ['a word, titles first', { search: 'cart' }, ['cart', 'badge']],
  ['a topic nobody sees', { search: 'race condition' }, ['prints']],
  ['two filters at once', { search: 'cart', minutes: '5' }, ['cart']],
])('filters by %s', (_, filters, ids) => {
  const found = findLevels(levels, { ...noFilters, ...filters }, { invoice: 0 });
  expect(found.map(({ id }) => id)).toEqual(ids);
});

it.each([
  ['It broke. Then it broke again.', 'It broke.'],
  ['The total is $10.10 now. Why?', 'The total is $10.10 now.'],
  ['It comes at 9 a.m. every day. Stop it.', 'It comes at 9 a.m. every day.'],
  ['Is it on? "Yes" says the page.', 'Is it on?'],
  ['No full stop', 'No full stop'],
])('takes the first sentence of “%s”', (report, sentence) => {
  expect(firstSentence(report)).toBe(sentence);
});
