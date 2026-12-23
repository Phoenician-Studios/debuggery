import summaries from 'virtual:incident-summaries';
import type { IncidentSummary } from './recording.ts';

/** Every recorded incident. `loadIncident` gets the rest of one. */
export const incidents: readonly IncidentSummary[] = summaries;

export function findIncident(id: string): IncidentSummary | undefined {
  return incidents.find((incident) => incident.id === id);
}
