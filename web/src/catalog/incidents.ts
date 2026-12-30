import summaries from 'virtual:incident-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { IncidentSummary } from './incidentRecording.ts';

/** Every recorded incident, easiest first. `loadIncident` gets the rest of one. */
export const incidents: readonly IncidentSummary[] = summaries.toSorted(byDifficulty);

/** Says what a page is about in a tab or a search result, after its own title. */
export const pageKind = 'Production incident';

export function findIncident(id: string): IncidentSummary | undefined {
  return incidents.find((incident) => incident.id === id);
}
