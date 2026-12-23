import { levels } from '../bug-hunt/catalog.ts';
import { loadRecording } from '../levels/loadRecording.ts';

/** Every Level in full. Loading them here also means screens open a Level without waiting. */
export const recordings = await Promise.all(levels.map(({ id }) => loadRecording(id)));
