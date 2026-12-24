import { readFileSync } from 'node:fs';
import type { Recording } from '../web/src/levels/recording.ts';

export function readRecording(levelId: string): Recording {
  const file = new URL(`../web/src/levels/recordings/${levelId}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, 'utf8')) as Recording;
}
