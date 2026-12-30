import { incidentRecordingSchema, type IncidentRecording } from '../catalog/incidentRecording.ts';

const recordingFiles = import.meta.glob<unknown>('./recordings/*.json', { import: 'default' });
const loaded = new Map<string, IncidentRecording>();

/** Downloads one incident's Recording, which is a file of its own. */
export async function loadIncident(incidentId: string): Promise<IncidentRecording> {
  const load = recordingFiles[`./recordings/${incidentId}.json`];
  if (!load) throw new Error(`No Recording for ${incidentId}`);
  const incident = loaded.get(incidentId) ?? incidentRecordingSchema.parse(await load());
  loaded.set(incidentId, incident);
  return incident;
}

/** The incident if it's already here, so one seen before opens without a pause. */
export function loadedIncident(incidentId: string): IncidentRecording | undefined {
  return loaded.get(incidentId);
}
