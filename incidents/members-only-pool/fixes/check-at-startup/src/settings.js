import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

/** Reads a settings file such as settings/live.env. */
export function loadSettings(file) {
  return parseEnv(readFileSync(file, 'utf8'));
}

/** A setting that's on or off. It's off if nobody set it, and anything unclear is an error. */
export function readSwitch(settings, name) {
  const value = settings[name] ?? 'false';
  if (value !== 'true' && value !== 'false') {
    throw new Error(`${name} has to be true or false, not "${value}"`);
  }
  return value === 'true';
}
