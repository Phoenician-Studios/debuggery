import { expect, it } from 'vitest';
import { splitFacts } from './facts.ts';

const factsIn = (report: string) =>
  splitFacts(report)
    .filter(({ isFact }) => isFact)
    .map(({ text }) => text);

it.each([
  ['Products 10, 20 and 30 never appear.', ['10', '20', '30']],
  ['The filter says "$1.50 to $9.99", but it costs $25.00.', ['"$1.50 to $9.99"', '$25.00']],
  ['It said “out of stock” at 14:30.', ['“out of stock”', '14:30']],
  ['We lost 12% of 1,200 orders.', ['12%', '1,200']],
  ['It started on 2026-10-14.', ['2026-10-14']],
])('finds the facts in: %s', (report, facts) => {
  expect(factsIn(report)).toEqual(facts);
});

it('leaves names with a digit in them alone', () => {
  expect(factsIn('Order F-2046 and the S3 bucket are fine, and so is v2.')).toEqual([]);
});

it('keeps every word of the report', () => {
  const report = 'It’s 5 boxes. "Usually twice that", they said.';
  expect(
    splitFacts(report)
      .map(({ text }) => text)
      .join(''),
  ).toBe(report);
  expect(splitFacts('')).toEqual([]);
});
