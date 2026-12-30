import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { QuestionStore } from '../src/questionStore.ts';

const migrations = new URL('../migrations/', import.meta.url);

/** A store without questions, with the database the way the migrations leave it. */
export function openStore(): QuestionStore {
  const db = new DatabaseSync(':memory:');
  for (const file of readdirSync(migrations).sort()) {
    db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  }
  return new QuestionStore(db);
}
