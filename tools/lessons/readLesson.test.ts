import { expect, it } from 'vitest';
import { readLesson } from './readLesson.ts';

const settings = {
  id: 'coupling',
  track: 'system-design',
  order: 1,
  stage: 'where-to-start',
  title: 'Coupling',
  summary: 'How much one part depends on another.',
  terms: ['cohesion'],
  minutes: 5,
  concepts: ['classes'],
};

/** Stands in for a lesson's folder. */
const read = (lesson: object) => (file: string) =>
  file.endsWith('.json') ? JSON.stringify(lesson) : 'Text';

it('knows that a lesson has its examples in every language', () => {
  const { format } = readLesson('lessons/coupling', read({ ...settings, inEveryLanguage: true }));
  expect(format).toMatchObject({ codeBlock: 'ts', inEveryLanguage: true });
});

it('has the examples of any other lesson in the language of its track', () => {
  const { format } = readLesson('lessons/coupling', read({ ...settings, track: 'java' }));
  expect(format).toMatchObject({ codeBlock: 'java', language: 'java' });
  expect(format.inEveryLanguage).toBeFalsy();
});

it.each([undefined, []])('refuses a lesson without search terms: %j', (terms) => {
  expect(() => readLesson('lessons/coupling', read({ ...settings, terms }))).toThrow(/terms/);
});
