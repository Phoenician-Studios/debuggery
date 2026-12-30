import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { Schedule } from '../src/schedule.ts';
import { website, type LookUpToken } from '../src/signIn.ts';

const migrations = new URL('../migrations/', import.meta.url);

/** One play and no shifts, with the database the way the migrations leave it. */
export function openTheater() {
  const db = new DatabaseSync(':memory:');
  for (const file of readdirSync(migrations).sort()) {
    db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  }
  const synopsis = 'A lighthouse keeper finds a letter that was never meant for her.';
  db.prepare('INSERT INTO plays VALUES (?, ?, ?)').run('p1', 'The Last Keeper', synopsis);

  const addShift = (id: string, startsAt: string, volunteerId: string | null = null) =>
    db
      .prepare('INSERT INTO shifts VALUES (?, ?, ?, ?, ?)')
      .run(id, 'p1', 'Coat check', startsAt, volunteerId);
  return { schedule: new Schedule(db), addShift };
}

/** Stands in for the sign-in service. The token is a name, and "ana|x" is Ana's token for service x. */
export const lookUpToken: LookUpToken = (token) => {
  const [volunteerId = '', audience = website] = token.split('|');
  return Promise.resolve(
    volunteerId === 'expired' ? null : { token, clientId: 'test', volunteerId, audience },
  );
};
