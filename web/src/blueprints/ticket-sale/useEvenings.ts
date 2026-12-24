import { useCallback, useEffect, useRef, useState } from 'react';
import type { EveningReport } from './report.ts';
import type { EveningOrder, EveningRun, StartEvening } from './runEvening.ts';

export interface Evenings {
  /** Plays an evening, or answers with the report of one that was played before. */
  play: (order: EveningOrder) => Promise<EveningReport>;
  /** Undefined until it has been played. */
  reportOf: (order: EveningOrder) => EveningReport | undefined;
  hasFailed: (order: EveningOrder) => boolean;
}

/**
 * Keeps the reports of the evenings played on this visit. A design always gets the same evening, so
 * only designs are saved, and the ones on screen are played again after a reload.
 */
export function useEvenings(
  onScreen: readonly EveningOrder[],
  startEvening: StartEvening,
): Evenings {
  const [reports, setReports] = useState<ReadonlyMap<string, EveningReport | 'failed'>>(new Map());
  const evenings = useRef(new Map<string, EveningRun>());

  const play = useCallback(
    (order: EveningOrder) => {
      const key = keyOf(order);
      const played = evenings.current.get(key);
      if (played) return played.report;
      const evening = startEvening({ design: order.design, night: order.night });
      evenings.current.set(key, evening);
      const keep = (report: EveningReport | 'failed') =>
        setReports((known) => new Map(known).set(key, report));
      evening.report.then(keep, () => {
        // Forgotten, so that trying again plays it again.
        evenings.current.delete(key);
        keep('failed');
      });
      return evening.report;
    },
    [startEvening],
  );

  useEffect(() => {
    for (const order of onScreen) {
      // Whoever plays it hears about a failure. Here there's nobody to tell but the page.
      if (!reports.has(keyOf(order))) play(order).catch(() => undefined);
    }
  }, [onScreen, reports, play]);

  useEffect(() => {
    const started = evenings.current;
    return () => {
      for (const evening of started.values()) evening.stop();
      started.clear();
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

function keyOf({ design, night }: EveningOrder): string {
  const decisions = Object.entries(design).sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify([night, decisions]);
}
