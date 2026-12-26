import { describe, expect, it } from 'vitest';
import { levelHref, problemHref } from '../addresses/hrefs.ts';
import { bugHunt, problemSet } from '../progress/sections.ts';
import { playReport } from './playReport.ts';

const sections = [
  { ...bugHunt, items: [bug('total-off'), bug('late-invoice')] },
  { ...problemSet, items: [{ id: 'chunk', title: 'Mailing batches' }] },
];

function bug(id: string) {
  return { id, title: `The ${id}` };
}

describe('playReport', () => {
  it('names what was played and says how much of it was solved, the most started first', () => {
    const { played } = playReport(
      [
        { item: 'chunk', starts: 4, solves: 1 },
        { item: 'late-invoice', starts: 9, solves: 9 },
      ],
      sections,
    );

    expect(played).toEqual([
      {
        id: 'late-invoice',
        title: 'The late-invoice',
        section: 'Bug Hunt',
        href: levelHref('late-invoice'),
        starts: 9,
        solves: 9,
        percentSolved: 100,
      },
      {
        id: 'chunk',
        title: 'Mailing batches',
        section: 'Problems',
        href: problemHref('chunk'),
        starts: 4,
        solves: 1,
        percentSolved: 25,
      },
    ]);
  });

  it('puts the ones that fewer people solved first when they were started as often', () => {
    const { played } = playReport(
      [
        { item: 'total-off', starts: 3, solves: 3 },
        { item: 'chunk', starts: 3, solves: 1 },
      ],
      sections,
    );

    expect(played.map(({ id }) => id)).toEqual(['chunk', 'total-off']);
  });

  it('lists by section what nobody has started', () => {
    expect(playReport([{ item: 'late-invoice', starts: 1, solves: 0 }], sections)).toMatchObject({
      notStarted: [
        { section: 'Bug Hunt', items: [{ title: 'The total-off', href: levelHref('total-off') }] },
        { section: 'Problems', items: [{ title: 'Mailing batches' }] },
      ],
    });
    expect(
      playReport(
        ['total-off', 'late-invoice', 'chunk'].map((item) => ({ item, starts: 1, solves: 0 })),
        sections,
      ).notStarted,
    ).toEqual([]);
  });

  it('keeps the counts of something that has left the site', () => {
    const { played } = playReport([{ item: 'old-bug', starts: 2, solves: 1 }], sections);

    expect(played).toEqual([
      {
        id: 'old-bug',
        title: 'old-bug',
        section: null,
        href: null,
        starts: 2,
        solves: 1,
        percentSolved: 50,
      },
    ]);
  });

  it('has no share for a solve whose start never arrived', () => {
    const { played } = playReport([{ item: 'chunk', starts: 0, solves: 1 }], sections);

    expect(played[0]?.percentSolved).toBeNull();
  });
});
