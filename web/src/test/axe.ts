import axe from 'axe-core';
import { expect } from 'vitest';

/** Fails the test with a readable list if axe finds accessibility problems in the element. */
export async function expectNoAxeViolations(element: Element): Promise<void> {
  const results = await axe.run(element, {
    // jsdom has no layout engine, so colour contrast can't be measured here.
    rules: { 'color-contrast': { enabled: false } },
  });
  const problems = results.violations.map((violation) => `${violation.id}: ${violation.help}`);
  expect(problems).toEqual([]);
}
