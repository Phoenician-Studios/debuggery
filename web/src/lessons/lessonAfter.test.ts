import { expect, it } from 'vitest';
import { lessonsIn } from '../catalog/lessons.ts';
import type { TrackId } from '../subjects/trackIds.ts';
import { required } from '../test/required.ts';
import { lessonAfter } from './lessonAfter.ts';

const last = (track: TrackId) => required(lessonsIn(track).at(-1), 'a lesson');

it('is the next one in the track, read or not', () => {
  const [first, second] = lessonsIn('java').map((lesson) => required(lesson, 'a lesson'));
  expect(lessonAfter(required(first, 'a lesson'), [required(second, 'a lesson').id])).toBe(second);
});

it('goes on to a track that builds on this one, where the reader left off', () => {
  const [first, second] = lessonsIn('spring');
  expect(lessonAfter(last('java'), [])).toBe(first);
  expect(lessonAfter(last('java'), [required(first, 'a lesson').id])).toBe(second);
});

it('has nothing when no track builds on it, or they’re all read', () => {
  expect(lessonAfter(last('python'), [])).toBeUndefined();
  expect(
    lessonAfter(
      last('java'),
      lessonsIn('spring').map(({ id }) => id),
    ),
  ).toBeUndefined();
});
