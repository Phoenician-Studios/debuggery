import type { BestScores } from '../best-scores/bestScores.ts';
import { firstLevelId } from '../bug-hunt/catalog.ts';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { LevelSummary } from '../levels/recording.ts';
import type { ChartedConstellation } from './chart.ts';
import { nextStop } from './nextStop.ts';

type Chart = readonly ChartedConstellation<LevelSummary>[];

/**
 * The Level to offer when none is open, from the open galaxy if there is one: a gentle one for
 * somebody who hasn't solved anything there, then the next unlit star. A finished galaxy points to
 * the others.
 */
export function suggestedLevel(
  chart: Chart,
  scores: BestScores,
  galaxyId?: string,
): LevelSummary | undefined {
  const inGalaxy = chart.filter(({ galaxy }) => galaxy.id === galaxyId);
  const here = inGalaxy.length > 0 ? inGalaxy : chart;
  return gentleStart(here, scores) ?? (nextStop(here, scores) ?? nextStop(chart, scores))?.level;
}

/** Undefined once a star is lit. */
function gentleStart(chart: Chart, scores: BestScores): LevelSummary | undefined {
  const levels = chart.flatMap(({ stars }) => stars.map(({ level }) => level));
  if (levels.some(({ id }) => scores[id] !== undefined)) return undefined;
  return levels.find(({ id }) => id === firstLevelId) ?? levels.toSorted(byDifficulty)[0];
}
