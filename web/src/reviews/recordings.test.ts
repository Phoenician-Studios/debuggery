import { expect, it } from 'vitest';
import { difficulties } from '../difficulty/difficulty.ts';
import { findLesson } from '../lessons/catalog.ts';
import { reviews } from './catalog.ts';
import { loadReview } from './loadReview.ts';

it('lists the easiest reviews first', () => {
  const order = reviews.map(({ difficulty }) => difficulties.indexOf(difficulty));
  expect(order).toEqual(order.toSorted((a, b) => a - b));
});

it.each(reviews.map(({ id }) => id))('%s only links to lessons that exist', async (id) => {
  const { lessons } = await loadReview(id);
  expect(lessons.filter((lessonId) => !findLesson(lessonId))).toEqual([]);
});
