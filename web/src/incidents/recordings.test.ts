import { expect, it } from 'vitest';
import { findLesson } from '../lessons/catalog.ts';
import { incidents } from './catalog.ts';
import { loadIncident } from './loadIncident.ts';

it.each(incidents.map(({ id }) => id))('%s only links to lessons that exist', async (id) => {
  const { lessons } = await loadIncident(id);
  expect(lessons.filter((lessonId) => !findLesson(lessonId))).toEqual([]);
});
