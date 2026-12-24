import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { designSteps, designStepsLessonId } from './designSteps.ts';

it('has the steps the lesson teaches, in the same order', () => {
  const lesson = readFileSync(`lessons/${designStepsLessonId}/lesson.md`, 'utf8');
  const numbered = [...lesson.matchAll(/^## \d\. (.+)$/gm)].map(([, name]) => name);
  expect(numbered).toEqual(designSteps.map(({ name, action }) => `${name}: ${action}`));
});
