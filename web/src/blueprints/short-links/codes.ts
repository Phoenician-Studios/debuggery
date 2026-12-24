import type { Design } from './design.ts';

/** Letters, capitals and digits. */
const characters = 62;
/** Given out in the two years before this morning, by the same rule and with the same length. */
export const codesInUse = 300_000_000;
/** Codes a curious stranger tries, to see whose links they can open. */
export const strangersGuesses = 1000;

export function possibleCodes(length: number): number {
  return characters ** length;
}

/** The part of all codes that are taken. It can't be more than all of them. */
export function shareTaken(length: number): number {
  return Math.min(1, codesInUse / possibleCodes(length));
}

/** How many of the stranger's guesses open somebody's link. */
export function guessesThatOpen({ codes, codeLength }: Design): number {
  // Codes that count up have no gaps, so counting back from your own always finds one.
  const share = codes === 'count-up' ? 1 : shareTaken(codeLength);
  return Math.round(strangersGuesses * share);
}

const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** A code to show in tables and logs. */
export function randomCode(length: number, random: () => number): string {
  return Array.from({ length }, () => alphabet[Math.floor(random() * characters)]).join('');
}
