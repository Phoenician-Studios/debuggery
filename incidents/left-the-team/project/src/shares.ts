import type { DatabaseSync } from 'node:sqlite';
import type { Permissions } from './permissions.ts';

/** Folders that somebody shared with one person, whatever team they're on. */
export class Shares {
  private readonly db: DatabaseSync;
  private readonly permissions: Permissions;

  constructor(db: DatabaseSync, permissions: Permissions) {
    this.db = db;
    this.permissions = permissions;
  }

  add(folder: string, person: string, sharedBy: string): void {
    this.db.prepare('INSERT INTO shares VALUES (?, ?, ?)').run(folder, person, sharedBy);
    this.permissions.forget(person, folder);
  }
}
