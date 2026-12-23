import summaries from 'virtual:incident-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { IncidentSummary } from './recording.ts';

/** Every recorded incident, easiest first. `loadIncident` gets the rest of one. */
export const incidents: readonly IncidentSummary[] = summaries.toSorted(byDifficulty);

export function findIncident(id: string): IncidentSummary | undefined {
  return incidents.find((incident) => incident.id === id);
}
