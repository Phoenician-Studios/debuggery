import { expect, it } from 'vitest';
import { lessonsIn } from '../catalog/lessons.ts';
import { topics } from '../catalog/topics.ts';
import { subjects } from '../subjects/topicSubjects.ts';
import { trackIds } from '../subjects/trackIds.ts';
import { lessonPages, pageCount, topicPages } from './trackPages.ts';

it.each(trackIds)('lists every lesson of %s once, in reading order', (id) => {
  const track = lessonPages(id);
  const listed = track.groups.flatMap(({ pages }) => pages.map((page) => page.id));
  expect(listed).toEqual(lessonsIn(id).map((lesson) => lesson.id));
  expect(pageCount(track)).toBe(listed.length);
});

it('puts lessons under their stages', () => {
  const { name, href, groups } = lessonPages('javascript');
  expect(name).toBe('JavaScript and TypeScript');
  expect(href).toBe('/#/lessons/track/javascript');
  const stage = groups.find(({ id }) => id === 'values-and-functions');
  expect(stage?.title).toBe('Values and functions');
  expect(stage?.pages).toContainEqual({
    id: 'closures',
    title: 'Closures',
    href: '/lessons/closures',
  });
});

it('lists every data structure page once, in the chosen language', () => {
  const tracks = [topicPages(subjects['big-o'], 'java'), topicPages(subjects.dsa, 'java')];
  const listed = tracks.flatMap(({ groups }) => groups.flatMap(({ pages }) => pages));
  expect(listed.map(({ id }) => id).sort()).toEqual(topics.map(({ id }) => id).sort());
  expect(listed.every(({ href }) => href.includes('java'))).toBe(true);
});
