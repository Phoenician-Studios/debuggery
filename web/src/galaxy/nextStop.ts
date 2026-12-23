import type { BestScores } from '../bug-hunt/progress.ts';
import type { ChartedConstellation } from './chart.ts';
import type { ChartedGalaxy } from './galaxies.ts';

export type NextStop<L> =
  { kind: 'star'; level: L } | { kind: 'galaxy'; galaxy: ChartedGalaxy; level: L };

/**
 * Where to go next: an unlit star in the same constellation, then the same galaxy, then
 * another open galaxy. Null when every star within reach is lit.
 */
export function nextStop<L extends { id: string }>(
  chart: readonly ChartedConstellation<L>[],
  openGalaxies: readonly ChartedGalaxy[],
  scores: BestScores,
  currentLevelId?: string,
): NextStop<L> | null {
  const current = chart.find(({ stars }) => stars.some(({ level }) => level.id === currentLevelId));
  const reachable = chart.filter(({ galaxy }) => openGalaxies.includes(galaxy));
  const firstUnlit = (constellations: readonly ChartedConstellation<L>[]) =>
    constellations
      .flatMap(({ stars }) => stars)
      .find(({ level }) => level.id !== currentLevelId && scores[level.id] === undefined)?.level;

  const nearby =
    firstUnlit(reachable.filter((each) => each === current)) ??
    firstUnlit(reachable.filter(({ galaxy }) => !current || galaxy === current.galaxy));
  if (nearby) return { kind: 'star', level: nearby };

  const level = firstUnlit(reachable);
  const galaxy = reachable.find(({ stars }) => stars.some((star) => star.level === level))?.galaxy;
  if (!level || !galaxy) return null;
  return current ? { kind: 'galaxy', galaxy, level } : { kind: 'star', level };
}
