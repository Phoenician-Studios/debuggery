import { loadPageFile } from '../loadPageFile.ts';
import { recordingSchema, type Recording } from './recording.ts';

const recordingFiles = import.meta.glob<unknown>('./recordings/*.json', { import: 'default' });
const loaded = new Map<string, Recording>();

/** Downloads one Level's Recording. Each one is its own file, so the map doesn't wait for them. */
export async function loadRecording(levelId: string): Promise<Recording> {
  const load = recordingFiles[`./recordings/${levelId}.json`];
  if (!load) throw new Error(`No Recording for ${levelId}`);
  const recording =
    loaded.get(levelId) ?? recordingSchema.parse(await loadPageFile(`level.${levelId}`, load));
  loaded.set(levelId, recording);
  return recording;
}

/** The Recording if it's already here, so a Level seen before opens without a pause. */
export function loadedRecording(levelId: string): Recording | undefined {
  return loaded.get(levelId);
}
