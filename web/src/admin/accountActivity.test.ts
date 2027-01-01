import { expect, it } from 'vitest';
import { problemHref } from '../addresses/hrefs.ts';
import { problemSet } from '../progress/sections.ts';
import { accountActivity } from './accountActivity.ts';

const sections = [{ ...problemSet, items: [{ id: 'chunk', title: 'Mailing batches' }] }];

it('puts the start and the solve of each thing in one row, in the order they came in', () => {
  const rows = accountActivity(
    [
      { item: 'chunk', event: 'solve', at: '2027-01-05T12:20:00.000Z' },
      { item: 'left-the-site', event: 'start', at: '2027-01-04T12:00:00.000Z' },
      { item: 'chunk', event: 'start', at: '2027-01-02T12:00:00.000Z' },
    ],
    sections,
  );

  expect(rows).toEqual([
    {
      id: 'chunk',
      title: 'Mailing batches',
      section: 'Problems',
      href: problemHref('chunk'),
      startedAt: '2027-01-02T12:00:00.000Z',
      solvedAt: '2027-01-05T12:20:00.000Z',
    },
    {
      id: 'left-the-site',
      title: 'left-the-site',
      section: null,
      href: null,
      startedAt: '2027-01-04T12:00:00.000Z',
      solvedAt: null,
    },
  ]);
});
