import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

/** Reads a settings file such as settings/live.env. */
export function loadSettings(file) {
  return parseEnv(readFileSync(file, 'utf8'));
}
