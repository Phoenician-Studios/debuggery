import { describe, expect, it } from 'vitest';
import { lessons } from '../../catalog/lessons.ts';
import { expectGoodWalkthrough } from '../../test/walkthroughs.ts';
import { loadLessonParts } from '../loadLessonParts.ts';
import { findDrawing, lessonDrawings } from './drawings.ts';

describe('the drawings in lessons', () => {
  it.each(Object.entries(lessonDrawings))('%s is easy to follow', (_name, drawing) => {
    expectGoodWalkthrough(drawing);
  });

  it('are the ones the lessons ask for', async () => {
    const parts = (await Promise.all(lessons.map(loadLessonParts))).flat();
    const wanted = parts.flatMap((part) => (part.kind === 'walkthrough' ? [part.name] : []));
    expect(wanted.toSorted()).toEqual(Object.keys(lessonDrawings).toSorted());
  });

  it('can’t be found by a wrong name', () => {
    expect(() => findDrawing('nope')).toThrow('no drawing called nope');
  });
});
