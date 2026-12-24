import { useCallback, useEffect, useRef, useState } from 'react';
import type { RunOrder, StartedRun, StartRun } from './startRun.ts';

export interface Reports<Design, Report> {
  /** Plays a rush, or answers with the report of one that was played before. */
  play: (order: RunOrder<Design>) => Promise<Report>;
  /** Undefined until it has been played. */
  reportOf: (order: RunOrder<Design>) => Report | undefined;
  hasFailed: (order: RunOrder<Design>) => boolean;
}

/**
 * Keeps the reports of the rushes played on this visit. A design always gets the same rush, so
 * only designs are saved, and the ones on screen are played again after a reload.
 */
export function useReports<Design extends object, Report extends object>(
  onScreen: readonly RunOrder<Design>[],
  startRun: StartRun<Design, Report>,
): Reports<Design, Report> {
  const [reports, setReports] = useState<ReadonlyMap<string, Report | 'failed'>>(new Map());
  const started = useRef(new Map<string, StartedRun<Report>>());

  const play = useCallback(
    (order: RunOrder<Design>) => {
      const key = keyOf(order);
      const played = started.current.get(key);
      if (played) return played.report;
      const run = startRun({ design: order.design, rush: order.rush });
      started.current.set(key, run);
      const keep = (report: Report | 'failed') =>
        setReports((known) => new Map(known).set(key, report));
      run.report.then(keep, () => {
        // Forgotten, so that trying again plays it again.
        started.current.delete(key);
        keep('failed');
      });
      return run.report;
    },
    [startRun],
  );

  useEffect(() => {
    for (const order of onScreen) {
      // Whoever plays it hears about a failure. Here there's nobody to tell but the page.
      if (!reports.has(keyOf(order))) play(order).catch(() => undefined);
    }
  }, [onScreen, reports, play]);

  useEffect(() => {
    const runs = started.current;
    return () => {
      for (const run of runs.values()) run.stop();
      runs.clear();
    };
  }, []);

  return {
    play,
    reportOf: (order) => {
      const report = reports.get(keyOf(order));
      return report === 'failed' ? undefined : report;
    },
    hasFailed: (order) => reports.get(keyOf(order)) === 'failed',
  };
}

function keyOf({ design, rush }: RunOrder<object>): string {
  const decisions = Object.entries(design).sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify([rush, decisions]);
}
