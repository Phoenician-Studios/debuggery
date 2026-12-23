import { describe, expect, it } from 'vitest';
import { getsNoEasier, type Depth } from './depth.ts';

describe('getsNoEasier', () => {
  it.each<[Depth[], boolean]>([
    [[], true],
    [['deep'], true],
    [['basics', 'basics', 'everyday', 'deep'], true],
    [['basics', 'deep', 'everyday'], false],
    [['everyday', 'basics'], false],
  ])('%j: %s', (order, expected) => {
    expect(getsNoEasier(order)).toBe(expected);
  });
});
