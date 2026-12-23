import type { DatabaseSync } from 'node:sqlite';
import type { Clock } from './clock.ts';
import type { Log } from './log.ts';

export interface PermissionsDeps {
  db: DatabaseSync;
  clock: Clock;
  log: Log;
  /** How long an answer is remembered before we ask the database again. */
  rememberMs?: number;
}

export interface Access {
  allowed: boolean;
  from: 'memory' | 'database';
}

/** Says who can open which folder. It's asked for every file, so it remembers its answers. */
export class Permissions {
  private readonly db: DatabaseSync;
  private readonly clock: Clock;
  private readonly log: Log;
  private readonly rememberMs: number;
  private readonly answers = new Map<string, { allowed: boolean; until: number }>();

  constructor({ db, clock, log, rememberMs = 12 * 60 * 60_000 }: PermissionsDeps) {
    this.db = db;
    this.clock = clock;
    this.log = log;
    this.rememberMs = rememberMs;
  }

  check(person: string, folder: string): Access {
    const now = this.clock.now().getTime();
    const remembered = this.answers.get(keyFor(person, folder));
    if (remembered && remembered.until > now) {
      return { allowed: remembered.allowed, from: 'memory' };
    }
    const allowed = this.lookUp(person, folder);
    this.answers.set(keyFor(person, folder), { allowed, until: now + this.rememberMs });
    return { allowed, from: 'database' };
  }

  /** Makes the next check ask the database again. */
  forget(person: string, folder: string): void {
    this.answers.delete(keyFor(person, folder));
    this.log.info('access forgotten', { person, folder });
  }

  /** People can open their teams' folders, and any folder that was shared with them. */
  private lookUp(person: string, folder: string): boolean {
    const row = this.db
      .prepare(
        `SELECT 1 FROM members JOIN team_folders USING (team)
           WHERE person = :person AND folder = :folder
         UNION
         SELECT 1 FROM shares WHERE person = :person AND folder = :folder`,
      )
      .get({ person, folder });
    return row !== undefined;
  }
}

const keyFor = (person: string, folder: string) => `${person} ${folder}`;
