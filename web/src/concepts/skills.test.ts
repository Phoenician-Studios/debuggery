import { expect, it } from 'vitest';
import { conceptIds } from './concepts.ts';
import { skillOf, skills } from './skills.ts';

it('goes by the first concept', () => {
  expect(skillOf({ concepts: ['security', 'caching'] })).toBe('security');
  expect(skillOf({ concepts: ['caching', 'security'] })).toBe('system-design');
  expect(skillOf({ concepts: [] })).toBeUndefined();
});

it('leaves no skill without a concept', () => {
  const covered = conceptIds.map((id) => skillOf({ concepts: [id] }));
  expect(Object.keys(skills).filter((id) => !covered.some((skill) => skill === id))).toEqual([]);
});
