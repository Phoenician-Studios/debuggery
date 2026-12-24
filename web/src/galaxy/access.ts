import type { BestScores } from '../bug-hunt/progress.ts';
import type { ChartedConstellation } from './chart.ts';
import { chartedGalaxies, findChartedGalaxy, type ChartedGalaxy } from './galaxies.ts';

type Chart = readonly ChartedConstellation<{ id: string }>[];

export interface GalaxyProgress {
  lit: number;
  total: number;
}

export function progressIn(galaxyId: string, chart: Chart, scores: BestScores): GalaxyProgress {
  const stars = chart.filter(({ galaxy }) => galaxy.id === galaxyId).flatMap(({ stars }) => stars);
  return {
    lit: stars.filter(({ level }) => scores[level.id] !== undefined).length,
    total: stars.length,
  };
}

/** Whether every star is lit. A galaxy with no stars yet is never finished. */
export function isFinished({ lit, total }: GalaxyProgress): boolean {
  return total > 0 && lit === total;
}

/** Galaxies whose unlock condition is met by these scores. */
export function earnedGalaxies(chart: Chart, scores: BestScores): string[] {
  return chartedGalaxies
    .filter(({ unlock }) => unlock && isFinished(progressIn(unlock.byFinishing, chart, scores)))
    .map(({ id }) => id);
}

interface Pass {
  /** Galaxies earned before. They stay open when new Levels arrive in the one that led there. */
  unlockedIds: readonly string[];
  isAdmin: boolean;
}

/** The galaxies this player may enter right now. */
export function openGalaxiesFor(
  chart: Chart,
  scores: BestScores,
  { unlockedIds, isAdmin }: Pass,
): ChartedGalaxy[] {
  const earned = earnedGalaxies(chart, scores);
  return chartedGalaxies.filter(
    ({ id, unlock }) => !unlock || isAdmin || unlockedIds.includes(id) || earned.includes(id),
  );
}

/** What still has to happen before a galaxy opens. */
export interface Lock extends GalaxyProgress {
  /** The name of the galaxy to finish. */
  byFinishing: string;
}

/** What keeps a Level closed, or null when the player can go there. */
export function lockOn(
  levelId: string,
  chart: Chart,
  openGalaxies: readonly ChartedGalaxy[],
  scores: BestScores,
): Lock | null {
  const home = chart.find(({ stars }) => stars.some(({ level }) => level.id === levelId))?.galaxy;
  if (!home?.unlock || openGalaxies.includes(home)) return null;
  const { byFinishing } = home.unlock;
  return {
    byFinishing: findChartedGalaxy(byFinishing)?.name ?? byFinishing,
    ...progressIn(byFinishing, chart, scores),
  };
}
