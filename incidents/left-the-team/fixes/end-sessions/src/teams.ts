import type { DatabaseSync } from 'node:sqlite';
import type { Log } from './log.ts';
import type { Permissions } from './permissions.ts';

export interface TeamsDeps {
  db: DatabaseSync;
  permissions: Permissions;
  log: Log;
}

export class Teams {
  private readonly db: DatabaseSync;
  private readonly permissions: Permissions;
  private readonly log: Log;

  constructor({ db, permissions, log }: TeamsDeps) {
    this.db = db;
    this.permissions = permissions;
    this.log = log;
  }

  /** Every team starts with one folder, its home folder. */
  create(team: string): void {
    this.addFolder(team, homeFolder(team));
  }

  addFolder(team: string, folder: string): void {
    this.db.prepare('INSERT INTO team_folders VALUES (?, ?)').run(team, folder);
  }

  addMember(team: string, person: string): void {
    this.db.prepare('INSERT INTO members VALUES (?, ?)').run(team, person);
    this.log.info('joined team', { person, team });
    for (const folder of this.foldersOf(team)) this.permissions.forget(person, folder);
  }

  removeMember(team: string, person: string): void {
    this.db.prepare('DELETE FROM members WHERE team = ? AND person = ?').run(team, person);
    this.log.info('left team', { person, team });
    this.permissions.forget(person, homeFolder(team));
    this.db.prepare('DELETE FROM sessions WHERE person = ?').run(person);
  }

  private foldersOf(team: string): string[] {
    const rows = this.db.prepare('SELECT folder FROM team_folders WHERE team = ?').all(team);
    return rows.map(({ folder }) => String(folder));
  }
}

const homeFolder = (team: string) => `${team}-home`;
