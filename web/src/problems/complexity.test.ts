import { expect, it } from 'vitest';
import { splitApproach } from './complexity.ts';

it('takes the question about complexity off the end', () => {
  expect(
    splitApproach('Count them once.\n\n### Time and space complexity\n\nAnswer out loud.\n'),
  ).toEqual({ approach: 'Count them once.', complexity: 'Answer out loud.\n' });
});

it('leaves an approach without the question as it is', () => {
  expect(splitApproach('Count them once.\n')).toEqual({ approach: 'Count them once.\n' });
});
