import { levels } from '../bug-hunt/catalog.ts';
import type { BestScores } from '../bug-hunt/progress.ts';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies } from '../galaxy/galaxies.ts';
import { nextStop } from '../galaxy/nextStop.ts';
import { incidents } from '../incidents/catalog.ts';
import type { IncidentSummary } from '../incidents/recording.ts';
import type { LevelSummary } from '../levels/recording.ts';

export interface WhereYouAre {
  solvedBugs: number;
  /** The bug to go on with, or undefined when they're all solved. */
  next: LevelSummary | undefined;
  /** The easiest incident that isn't solved yet. */
  nextIncident: IncidentSummary | undefined;
}

/** How far a player got in Bug Hunt, so that the home page can pick up from there. */
export function whereYouAre(scores: BestScores): WhereYouAre {
  return {
    solvedBugs: levels.filter(({ id }) => scores[id] !== undefined).length,
    next: nextStop(chartGalaxies(chartedGalaxies, levels), scores)?.level,
    nextIncident: incidents.find(({ id }) => scores[id] === undefined),
  };
}
