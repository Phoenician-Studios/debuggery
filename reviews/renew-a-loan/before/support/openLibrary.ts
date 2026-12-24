import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { LoanStore } from '../src/loanStore.ts';

const migrations = new URL('../migrations/', import.meta.url);

/** An empty library, with the database the way the migrations leave it. */
export function openLibrary() {
  const db = new DatabaseSync(':memory:');
  for (const file of readdirSync(migrations).sort()) {
    db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  }
  return { db, store: new LoanStore(db) };
}
