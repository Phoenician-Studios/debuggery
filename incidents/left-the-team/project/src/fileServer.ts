import type { AccessRecord } from './accessRecord.ts';
import type { Log } from './log.ts';
import type { Permissions } from './permissions.ts';
import type { Sessions } from './sessions.ts';

export interface FileServerDeps {
  sessions: Sessions;
  permissions: Permissions;
  accessRecord: AccessRecord;
  log: Log;
}

export type OpenResult = 'opened' | 'refused' | 'signed out';

export class FileServer {
  private readonly deps: FileServerDeps;

  constructor(deps: FileServerDeps) {
    this.deps = deps;
  }

  signIn(person: string): number {
    this.deps.log.info('signed in', { person });
    return this.deps.sessions.start(person);
  }

  openFolder(session: number, folder: string): OpenResult {
    const { sessions, permissions, accessRecord, log } = this.deps;
    const person = sessions.personFor(session);
    if (person === undefined) return 'signed out';

    const { allowed, from } = permissions.check(person, folder);
    const result = allowed ? 'opened' : 'refused';
    accessRecord.add(person, folder, result);
    log.info(`folder ${result}`, { person, folder, answer_from: from });
    return result;
  }
}
