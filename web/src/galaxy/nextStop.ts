import type { BestScores } from '../best-scores/bestScores.ts';
import type { ChartedConstellation } from './chart.ts';
import type { ChartedGalaxy } from './galaxies.ts';

export type NextStop<L> =
  | { kind: 'star'; level: L }
  | { kind: 'galaxy'; galaxy: ChartedGalaxy; level: L; finished: ChartedGalaxy };

/**
 * Where to go next: an unlit star in the same constellation, then the same galaxy, then
 * another galaxy. Null when every star is lit.
 */
export function nextStop<L extends { id: string }>(
  chart: readonly ChartedConstellation<L>[],
  scores: BestScores,
  currentLevelId?: string,
): NextStop<L> | null {
  const current = chart.find(({ stars }) => stars.some(({ level }) => level.id === currentLevelId));
  const firstUnlit = (constellations: readonly ChartedConstellation<L>[]) =>
    constellations
      .flatMap(({ stars }) => stars)
      .find(({ level }) => level.id !== currentLevelId && scores[level.id] === undefined)?.level;

  const nearby =
    firstUnlit(chart.filter((each) => each === current)) ??
    firstUnlit(chart.filter(({ galaxy }) => !current || galaxy === current.galaxy));
  if (nearby) return { kind: 'star', level: nearby };

  const level = firstUnlit(chart);
  const galaxy = chart.find(({ stars }) => stars.some((star) => star.level === level))?.galaxy;
  if (!level || !galaxy) return null;
  return current
    ? { kind: 'galaxy', galaxy, level, finished: current.galaxy }
    : { kind: 'star', level };
}
