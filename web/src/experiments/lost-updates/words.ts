import {
  isFinished,
  jarsAtFirst,
  jarsExpected,
  lostChangeOf,
  people,
  wanted,
  type Person,
  type Protection,
  type Shelf,
} from './shelf.ts';

export function resultOf(shelf: Shelf): string {
  const lost = lostChangeOf(shelf);
  if (lost) return `${lost}’s change is lost.`;
  return isFinished(shelf) ? 'Both changes are saved.' : 'They aren’t finished yet.';
}

export function detailsOf(shelf: Shelf): string {
  const says = `The database says ${shelf.jars} jars.`;
  if (isFinished(shelf)) {
    return shelf.jars === jarsExpected
      ? `${says} That’s right: ${jarsAtFirst} − ${wanted.Ana} − ${wanted.Ben}.`
      : `${says} There should be ${jarsExpected}, and nobody got an error.`;
  }
  const refused = people.find((who) => shelf.progress[who].wasRefused);
  return refused ? `${says} ${refused} has to read again, because the row changed.` : says;
}

/** What someone's button says: their next step. */
export function nextStepOf(shelf: Shelf, protection: Protection, who: Person): string {
  const { phase, wasRefused } = shelf.progress[who];
  if (phase === 'done') return `${who} is done`;
  if (phase === 'waiting') return `${who} is waiting`;
  if (phase === 'read') return `${who} saves`;
  if (protection === 'atomic') return `${who} updates`;
  return wasRefused ? `${who} reads again` : `${who} reads`;
}
