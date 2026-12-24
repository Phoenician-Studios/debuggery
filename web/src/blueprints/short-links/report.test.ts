import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { firstDesign } from './design.ts';
import { bigShow, weekday } from './morning.ts';
import { reportOn } from './report.ts';

describe('the report on a morning', { timeout: simulationTimeout }, () => {
  const report = reportOn({ ...firstDesign, keepSeconds: 300, servers: 12 }, weekday);
  const tableOf = (name: string) => report.tables.find((table) => table.name === name);

  it('lists links that lost their code', () => {
    expect(tableOf('replaced_links')?.about).toMatch(/^\d+ of [\d,]+ new links took a code/);
    expect(tableOf('replaced_links')?.rows).toHaveLength(12);
  });

  it('shows when a link was taken down, and when it last sent someone on', () => {
    expect(tableOf('links_taken_down')?.rows[0]).toEqual([
      expect.stringMatching(/^\w{5}$/),
      '08:00:10',
      expect.stringMatching(/^08:0/),
    ]);
  });

  it('keeps only a few lines of each kind', () => {
    expect(report.logs.length).toBeLessThan(80);
    expect(report.logs.find(({ fields }) => 'opened' in fields)?.fields).toEqual({ opened: 327 });
  });

  it('survives the trip out of a Worker', () => {
    expect(structuredClone(report)).toEqual(report);
  });

  it('puts the link from the show at the top of the busiest', () => {
    const [busiest] = reportOn(firstDesign, bigShow).tables;
    const clicks = busiest?.rows.map(([, count]) => Number(String(count).replaceAll(',', '')));
    expect(clicks?.[0]).toBeGreaterThan((clicks?.[1] ?? 0) * 5);
  });
});
