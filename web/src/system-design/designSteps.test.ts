import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lessons } from '../lessons/catalog.ts';
import { designSteps, designStepsLessonId, findDesignStep } from './designSteps.ts';

it('has the steps the lesson teaches, in the same order', () => {
  const lesson = readFileSync(`lessons/${designStepsLessonId}/lesson.md`, 'utf8');
  const numbered = [...lesson.matchAll(/^## \d\. (.+)$/gm)].map(([, name]) => name);
  expect(numbered).toEqual(designSteps.map(({ name, action }) => `${name}: ${action}`));
});

it('finds a step by its number, counted from 1', () => {
  expect(findDesignStep(1).name).toBe('Requirements');
  expect(findDesignStep(5).name).toBe('Bottlenecks and trade-offs');
  expect(() => findDesignStep(6)).toThrow('There is no design step 6');
});

it('has every other System design lesson name its step, and no lesson of another subject', () => {
  const withStep = lessons.filter(({ designStep }) => designStep !== undefined);
  const expected = lessons.filter(
    ({ id, track }) => track === 'system-design' && id !== designStepsLessonId,
  );
  expect(withStep).toEqual(expected);
});

it('has a lesson behind every step', () => {
  const covered = new Set(lessons.map(({ designStep }) => designStep));
  expect(designSteps.filter((_, index) => !covered.has(index + 1))).toEqual([]);
});
