import { findLevel, firstLevelId } from '../bug-hunt/catalog.ts';
import type { BestScores } from '../bug-hunt/progress.ts';
import type { LevelSummary } from '../levels/recording.ts';
import type { ChartedConstellation } from './chart.ts';
import { nextStop } from './nextStop.ts';

/** The Level to offer when none is open: a gentle one for newcomers, then the next unlit star. */
export function suggestedLevel(
  chart: readonly ChartedConstellation<LevelSummary>[],
  scores: BestScores,
): LevelSummary | undefined {
  const firstLevel = Object.keys(scores).length === 0 ? findLevel(firstLevelId) : undefined;
  return firstLevel ?? nextStop(chart, scores)?.level;
}
