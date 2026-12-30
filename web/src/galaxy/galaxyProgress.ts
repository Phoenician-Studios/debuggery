import type { BestScores } from '../best-scores/bestScores.ts';
import type { ChartedConstellation } from './chart.ts';

type Chart = readonly ChartedConstellation<{ id: string }>[];

export interface GalaxyProgress {
  lit: number;
  total: number;
}

/** How many stars of a galaxy are lit. */
export function progressIn(galaxyId: string, chart: Chart, scores: BestScores): GalaxyProgress {
  const stars = chart.filter(({ galaxy }) => galaxy.id === galaxyId).flatMap(({ stars }) => stars);
  return {
    lit: stars.filter(({ level }) => scores[level.id] !== undefined).length,
    total: stars.length,
  };
}
