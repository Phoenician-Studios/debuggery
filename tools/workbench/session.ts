import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { copyTree } from '../levels/files.ts';
import { stripMarkers } from '../levels/markers.ts';

/**
 * A Workbench session keeps two copies of a Level's or Round's project: the player's own, which
 * they edit, and an untouched original to compare against and to replay their tests on.
 */
export interface SessionFolders {
  root: string;
  attempt: string;
  original: string;
  sessionFile: string;
}

const sessionSchema = z.object({
  /** The Level's or Round's id. Older sessions on disk use this name, so it stays. */
  levelId: z.string(),
  startedAt: z.iso.datetime(),
});

export type Session = z.infer<typeof sessionSchema>;

export function sessionFolders(workbenchDir: string, levelId: string): SessionFolders {
  const root = join(workbenchDir, levelId);
  return {
    root,
    attempt: join(root, 'project'),
    original: join(root, '.original'),
    sessionFile: join(root, 'session.json'),
  };
}

export class SessionError extends Error {}

export interface StartOptions {
  /** The Level's or Round's folder. Its project/ is what the player gets. */
  sourceDir: string;
  id: string;
  workbenchDir: string;
  /** Throw away an earlier attempt instead of refusing. */
  fresh: boolean;
  now: Date;
}

export async function startSession(options: StartOptions): Promise<SessionFolders> {
  const folders = sessionFolders(options.workbenchDir, options.id);
  if (existsSync(folders.root)) {
    if (!options.fresh) {
      throw new SessionError(
        `You already have an attempt at ${options.id} in ${folders.attempt}. ` +
          'Keep working on it, or start over with --fresh.',
      );
    }
    await rm(folders.root, { recursive: true, force: true });
  }

  const project = join(options.sourceDir, 'project');
  await copyTree(project, folders.attempt, stripMarkers);
  await copyTree(project, folders.original, stripMarkers);
  const session: Session = { levelId: options.id, startedAt: options.now.toISOString() };
  await mkdir(folders.root, { recursive: true });
  await writeFile(folders.sessionFile, `${JSON.stringify(session, null, 2)}\n`);
  return folders;
}

export async function readSession(folders: SessionFolders): Promise<Session> {
  if (!existsSync(folders.sessionFile)) {
    throw new SessionError(`No Workbench attempt found in ${folders.root}. Start one first.`);
  }
  const raw: unknown = JSON.parse(await readFile(folders.sessionFile, 'utf8'));
  return sessionSchema.parse(raw);
}
