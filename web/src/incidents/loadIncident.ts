import { incidentRecordingSchema, type IncidentRecording } from './recording.ts';

const recordingFiles = import.meta.glob<unknown>('./recordings/*.json', { import: 'default' });

/** Downloads one incident's Recording, which is a file of its own. */
export async function loadIncident(incidentId: string): Promise<IncidentRecording> {
  const load = recordingFiles[`./recordings/${incidentId}.json`];
  if (!load) throw new Error(`No Recording for ${incidentId}`);
  return incidentRecordingSchema.parse(await load());
}
