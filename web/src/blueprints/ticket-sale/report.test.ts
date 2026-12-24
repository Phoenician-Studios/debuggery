import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { firstDesign } from './design.ts';
import { openingNight } from './evening.ts';
import { reportOn } from './report.ts';

describe('the report on an evening', { timeout: simulationTimeout }, () => {
  const report = reportOn(firstDesign, openingNight);

  it('puts the seat that was sold twice at the top of the tickets', () => {
    const tickets = report.tables.find(({ name }) => name === 'tickets');
    const [first, second] = tickets?.rows ?? [];
    expect(first?.[0]).toBe(second?.[0]);
    expect(first?.[1]).not.toBe(second?.[1]);
  });

  it('puts seats held by people who never paid at the top of the seats', () => {
    const seats = report.tables.find(({ name }) => name === 'seats');
    expect(seats?.rows).toHaveLength(12);
    expect(seats?.rows[0]).toEqual([
      expect.stringMatching(/^\d+-\d+$/),
      'held',
      expect.any(Number),
      expect.stringMatching(/^19:/),
    ]);
  });

  it('keeps every line about the people it follows, and only a few of the rest', () => {
    expect(report.logs.length).toBeLessThan(200);
    for (const { customer, moments } of report.stories) {
      const lines = report.logs.filter(({ fields }) => fields['customer'] === customer);
      expect(lines).toHaveLength(moments.length);
    }
  });

  it('survives the trip out of a Worker', () => {
    expect(structuredClone(report)).toEqual(report);
  });
});
