import { clockTime as clockFrom } from '../lab/format.ts';

const afternoonStartsAt = 14;

/** `14:03:20`, from seconds after two. */
export function clockTime(seconds: number): string {
  return clockFrom(afternoonStartsAt, seconds);
}
