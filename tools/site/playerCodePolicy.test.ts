import { describe, expect, it } from 'vitest';
import { playerCodePolicyProblems } from './playerCodePolicy.ts';

const rule =
  "/assets/worker-*\n  ! Content-Security-Policy\n  Content-Security-Policy: default-src 'none'; script-src 'unsafe-eval'\n";
const assets = ['index-abc.js', 'worker-abc.js', 'worker-def.js'];

describe('playerCodePolicyProblems', () => {
  it('accepts a build that keeps the Workers from loading anything', () => {
    expect(playerCodePolicyProblems(`# A comment\n${rule}`, assets)).toEqual([]);
  });

  it.each([
    ['neither Worker has', ['index-abc.js', 'runner-abc.js', 'query-def.js']],
    ['one of the Workers doesn’t have', ['index-abc.js', 'worker-abc.js', 'query-def.js']],
  ])('notices when %s the name the rule expects', (_, names) => {
    expect(playerCodePolicyProblems(rule, names)).toHaveLength(1);
  });

  it.each([
    ['is missing', ''],
    [
      'keeps the policy of the pages',
      "/assets/worker-*\n  Content-Security-Policy: default-src 'none'; script-src 'unsafe-eval'\n",
    ],
    ['is empty', '/assets/worker-*\n'],
    [
      'allows requests',
      "/assets/worker-*\n  ! Content-Security-Policy\n  Content-Security-Policy: default-src 'self'; script-src 'unsafe-eval'\n",
    ],
    [
      'only forbids requests',
      "/assets/worker-*\n  ! Content-Security-Policy\n  Content-Security-Policy: connect-src 'none'\n",
    ],
    [
      'belongs to another path',
      "/assets/worker-*\n  X-Robots-Tag: none\n/other\n  ! Content-Security-Policy\n  Content-Security-Policy: default-src 'none'; script-src 'unsafe-eval'\n",
    ],
  ])('notices when the rule %s', (_, headers) => {
    expect(playerCodePolicyProblems(headers, assets)).toHaveLength(1);
  });
});
