import { describe, expect, it } from 'vitest';
import { lessonsIn } from '../catalog/lessons.ts';
import { problems } from '../catalog/problems.ts';
import type { ConceptId } from '../concepts/concepts.ts';
import { describeConcepts, lessonsBefore, lessonsBehind, trackFor } from './ideas.ts';

const tagged = (...concepts: ConceptId[]) => ({ concepts });
const lesson = (id: string, ...concepts: ConceptId[]) => ({ id, concepts });
const lessons = [
  lesson('trees', 'recursion'),
  lesson('this', 'references', 'closures'),
  lesson('closures', 'closures'),
  lesson('async', 'async', 'timers'),
  lesson('maps', 'maps-and-sets'),
];
const ids = (found: { id: string }[]) => found.map(({ id }) => id);

describe('describeConcepts', () => {
  it.each([
    [tagged('sliding-window', 'sorting'), 'Sorting and a pattern to spot'],
    [tagged('graphs', 'recursion'), 'A pattern to spot'],
    [tagged('async', 'closures'), 'Asynchronous code, Closures'],
  ])('keeps the pattern to itself until the Problem is solved', (problem, words) => {
    expect(describeConcepts(problem, false)).toBe(words);
  });

  it('names everything once it is solved', () => {
    expect(describeConcepts(tagged('sliding-window', 'sorting'), true)).toBe(
      'Sliding window, Sorting',
    );
  });
});

describe('lessonsBefore', () => {
  it('takes the lesson that is mainly about each Concept, in the order of the Problem', () => {
    expect(ids(lessonsBefore(tagged('closures', 'async'), lessons))).toEqual(['closures', 'async']);
  });

  it('stops at two', () => {
    const problem = tagged('maps-and-sets', 'async', 'closures');
    expect(ids(lessonsBefore(problem, lessons))).toEqual(['maps', 'async']);
  });

  it('leaves out patterns, and Concepts no lesson is mainly about', () => {
    expect(lessonsBefore(tagged('recursion', 'timers'), lessons)).toEqual([]);
  });
});

describe('lessonsBehind', () => {
  it('names only the patterns', () => {
    expect(ids(lessonsBehind(tagged('recursion', 'closures'), lessons))).toEqual(['trees']);
  });
});

it('every Problem has a lesson to read, before or after solving it', () => {
  const without = problems.filter((problem) => {
    const taught = lessonsIn(trackFor(problem));
    return [...lessonsBefore(problem, taught), ...lessonsBehind(problem, taught)].length === 0;
  });
  expect(ids(without)).toEqual([]);
});
