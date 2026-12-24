import { expect, it } from 'vitest';
import { complexityTitle, followUpTitle, splitApproach } from './lastQuestion.ts';

it.each([complexityTitle, followUpTitle])('takes "%s" off the end', (title) => {
  expect(splitApproach(`Count them once.\n\n### ${title}\n\nAnswer out loud.\n`)).toEqual({
    approach: 'Count them once.',
    question: { title, text: 'Answer out loud.\n' },
  });
});

it('leaves an approach without a question as it is', () => {
  expect(splitApproach('Count them once.\n')).toEqual({ approach: 'Count them once.\n' });
});
