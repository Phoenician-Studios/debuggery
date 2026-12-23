import { describe, expect, it } from 'vitest';
import { hiddenTestPath, roundSpecSchema, type RoundSpec } from './spec.ts';

const valid: RoundSpec = {
  id: 'shop',
  title: 'Shop',
  language: 'typescript',
  stack: 'Node, TypeScript',
  minutes: 30,
  tasks: [{ id: 'totals', kind: 'bug', title: 'Totals', debrief: 'Rounding.' }],
  nearMisses: [{ id: 'round-down', task: 'totals', summary: 'Rounds down.' }],
};

describe('roundSpecSchema', () => {
  it('accepts a valid Round', () => {
    expect(roundSpecSchema.parse(valid)).toEqual(valid);
  });

  it('rejects two tasks with the same id', () => {
    const tasks = [...valid.tasks, ...valid.tasks];
    expect(() => roundSpecSchema.parse({ ...valid, tasks })).toThrow(/unique/);
  });

  it('rejects a near-miss for a task that does not exist', () => {
    const nearMisses = [{ id: 'x', task: 'coupons', summary: 'Nope.' }];
    expect(() => roundSpecSchema.parse({ ...valid, nearMisses })).toThrow(/near-miss/);
  });

  it('rejects a Round with no tasks', () => {
    expect(() => roundSpecSchema.parse({ ...valid, tasks: [], nearMisses: [] })).toThrow();
  });
});

describe('hiddenTestPath', () => {
  it('uses the extension of the Round language', () => {
    expect(hiddenTestPath(valid, 'totals')).toBe('test/round-totals.test.ts');
    expect(hiddenTestPath({ ...valid, language: 'javascript' }, 'totals')).toBe(
      'test/round-totals.test.js',
    );
  });
});
