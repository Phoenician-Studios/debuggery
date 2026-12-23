import { describe, expect, it } from 'vitest';
import type { LessonSpec } from '../lessons/lessonSpec.ts';
import type { Stage } from '../lessons/tracks.ts';
import { byStage, readingTime } from './stages.ts';

const lesson = (id: string, minutes: number, stage?: string): LessonSpec => ({
  id,
  track: 'math',
  order: 1,
  stage,
  buildsOn: [],
  terms: [],
  title: id,
  summary: id,
  minutes,
  concepts: ['logic'],
});

const stage = (id: string): Stage => ({ id, name: id, goal: id, depth: 'basics' });

describe('byStage', () => {
  it('keeps a track without stages as one list', () => {
    const lessons = [lesson('a', 5), lesson('b', 5)];
    expect(byStage(lessons, undefined)).toEqual([{ stage: undefined, lessons }]);
  });

  it('follows the order of the stages and leaves out empty ones', () => {
    const [first, second] = [lesson('a', 5, 'basics'), lesson('b', 5, 'chance')];
    const stages = [stage('basics'), stage('measuring'), stage('chance')];
    expect(byStage([second, first], stages)).toEqual([
      { stage: stage('basics'), lessons: [first] },
      { stage: stage('chance'), lessons: [second] },
    ]);
  });
});

describe('readingTime', () => {
  it.each([
    [[5, 40], '45 min'],
    [[30, 30], '1 h'],
    [[60, 65], '2 h 5 min'],
  ])('adds up %j', (minutes, expected) => {
    expect(readingTime(minutes.map((each) => lesson('a', each)))).toBe(expected);
  });
});
