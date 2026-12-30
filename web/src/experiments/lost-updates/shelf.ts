export const people = ['Ana', 'Ben'] as const;
export type Person = (typeof people)[number];

/** What keeps one person's change safe from the other's. */
export type Protection = 'none' | 'atomic' | 'lock' | 'version';

export const jarsAtFirst = 10;
export const wanted: Record<Person, number> = { Ana: 1, Ben: 3 };
export const jarsExpected = jarsAtFirst - wanted.Ana - wanted.Ben;

type Phase = 'idle' | 'waiting' | 'read' | 'done';

export interface Progress {
  phase: Phase;
  /** What this person read, which may be out of date by now. */
  copy: number | null;
  version: number;
  /** Set when their save changed no rows, so they have to read again. */
  wasRefused: boolean;
}

export interface Entry {
  who: Person;
  says: string;
  /** The jars in the database after this step. */
  jars: number;
}

export interface Shelf {
  jars: number;
  version: number;
  lockedBy: Person | null;
  progress: Record<Person, Progress>;
  /** Who saved, in order, and what they had read before. */
  saves: { who: Person; copy: number }[];
  log: Entry[];
}

const atRest: Progress = { phase: 'idle', copy: null, version: 0, wasRefused: false };

const other = (who: Person): Person => (who === 'Ana' ? 'Ben' : 'Ana');

/** Plays the turns in order. A turn of someone who waits or has finished does nothing. */
export function playTurns(protection: Protection, turns: readonly Person[]): Shelf {
  const shelf: Shelf = {
    jars: jarsAtFirst,
    version: 1,
    lockedBy: null,
    progress: { Ana: atRest, Ben: atRest },
    saves: [],
    log: [],
  };
  for (const who of turns) if (canMove(shelf, who)) takeTurn(shelf, protection, who);
  return shelf;
}

export const canMove = ({ progress }: Shelf, who: Person) =>
  progress[who].phase !== 'waiting' && progress[who].phase !== 'done';

export const isFinished = ({ progress }: Shelf) =>
  people.every((who) => progress[who].phase === 'done');

function takeTurn(shelf: Shelf, protection: Protection, who: Person) {
  if (protection === 'atomic') updateInPlace(shelf, who);
  else if (shelf.progress[who].phase === 'read') save(shelf, protection, who);
  else if (protection === 'lock' && shelf.lockedBy) wait(shelf, who);
  else read(shelf, protection, who);
}

function note(shelf: Shelf, who: Person, says: string) {
  shelf.log.push({ who, says, jars: shelf.jars });
}

function setProgress(shelf: Shelf, who: Person, changed: Partial<Progress>) {
  shelf.progress[who] = { ...shelf.progress[who], ...changed };
}

function read(shelf: Shelf, protection: Protection, who: Person) {
  setProgress(shelf, who, {
    phase: 'read',
    copy: shelf.jars,
    version: shelf.version,
    wasRefused: false,
  });
  if (protection === 'lock') {
    shelf.lockedBy = who;
    note(shelf, who, `reads ${shelf.jars} and locks the row`);
  } else if (protection === 'version') {
    note(shelf, who, `reads ${shelf.jars}, version ${shelf.version}`);
  } else {
    note(shelf, who, `reads ${shelf.jars}`);
  }
}

function wait(shelf: Shelf, who: Person) {
  setProgress(shelf, who, { phase: 'waiting' });
  note(shelf, who, `asks for the row, and waits for ${other(who)}’s lock`);
}

function updateInPlace(shelf: Shelf, who: Person) {
  shelf.saves.push({ who, copy: shelf.jars });
  shelf.jars -= wanted[who];
  setProgress(shelf, who, { phase: 'done' });
  note(shelf, who, `sends “take ${wanted[who]}”, and the database calculates ${shelf.jars}`);
}

function save(shelf: Shelf, protection: Protection, who: Person) {
  const { copy, version } = shelf.progress[who];
  if (copy === null) throw new Error(`${who} saves without having read`);
  if (protection === 'version' && version !== shelf.version) {
    setProgress(shelf, who, { phase: 'idle', copy: null, wasRefused: true });
    note(
      shelf,
      who,
      `tries to save version ${version}, but the row is at version ${shelf.version} now, so 0 rows changed`,
    );
    return;
  }
  shelf.jars = copy - wanted[who];
  shelf.version += 1;
  shelf.saves.push({ who, copy });
  setProgress(shelf, who, { phase: 'done' });
  note(shelf, who, `saves ${copy} − ${wanted[who]} = ${shelf.jars}`);
  if (protection === 'lock') passLockOn(shelf, who);
}

function passLockOn(shelf: Shelf, from: Person) {
  shelf.lockedBy = null;
  const next = other(from);
  if (shelf.progress[next].phase === 'waiting') read(shelf, 'lock', next);
}

/** Whose change the last save wrote over, if anyone's. */
export function lostChangeOf({ saves }: Shelf): Person | null {
  const [first, second] = saves;
  // The second save started from the number that was there before the first.
  return first && second && second.copy === first.copy ? first.who : null;
}
