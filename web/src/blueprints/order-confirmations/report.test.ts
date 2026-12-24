import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { sale, weekday } from './afternoon.ts';
import { firstDesign, type Design } from './design.ts';
import { reportOn } from './report.ts';
import { designWording } from './wording.ts';

const design: Design = {
  beforeAnswer: 'order-only',
  handover: 'send-first',
  workers: 16,
  acknowledge: 'after',
  onFailure: 'set-aside',
  onRepeat: 'nothing',
};

describe('the report on an afternoon', { timeout: simulationTimeout }, () => {
  const report = reportOn(design, sale);
  const tableOf = (name: string) => report.tables.find((table) => table.name === name);

  it('lists the emails that shouldn’t have been sent', () => {
    expect(tableOf('wrong_emails')?.about).toMatch(/orders got more emails than they should/);
    expect(tableOf('wrong_emails')?.rows).toHaveLength(12);
  });

  it('shows what was set aside, and why', () => {
    expect(tableOf('dead_letters')?.rows[0]).toEqual([
      expect.any(Number),
      expect.stringMatching(/^14:0/),
      'empty',
    ]);
  });

  it('compares what was sold with what there was', () => {
    const [plant, stock, sold] = tableOf('stock')?.rows[0] ?? [];
    expect([plant, stock]).toEqual(['string of hearts', '1,500']);
    expect(Number(String(sold).replace(',', ''))).toBeGreaterThan(1500);
  });

  it('lists orders that nobody will ever confirm', () => {
    const lost = reportOn(firstDesign, weekday).tables[0];
    expect(lost?.about).toMatch(/^\d+ orders will never get a confirmation/);
  });

  it('keeps only a few lines of each kind, and survives the trip out of a Worker', () => {
    expect(report.logs.length).toBeLessThan(140);
    expect(structuredClone(report)).toEqual(report);
  });
});

describe('a design in one line', () => {
  it('leaves out decisions that make no difference', () => {
    expect(designWording(firstDesign)).toBe('everything in the checkout');
  });

  it('names every other decision', () => {
    expect(designWording({ ...design, workers: 1 })).toBe(
      'only the order first · job sent, then saved · 1 worker · acknowledged when done · 5 tries · repeats sent',
    );
  });
});
