import { clockTime as clockFrom } from '../lab/format.ts';

const morningStartsAt = 8;

/** `08:03:20`, from seconds after eight. */
export function clockTime(seconds: number): string {
  return clockFrom(morningStartsAt, seconds);
}
