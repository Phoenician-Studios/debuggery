import { createHash } from 'node:crypto';
import { checkIds, reads, type CheckId } from './checks.ts';

/** A committed file: its path, and the rest of what `git ls-tree` says about it. */
export interface TreeFile {
  path: string;
  contents: string;
}

/** Reads the output of `git ls-tree -r -z`. */
export function parseTree(output: string): TreeFile[] {
  return output
    .split('\0')
    .filter((line) => line !== '')
    .map((line) => {
      const tab = line.indexOf('\t');
      return { path: line.slice(tab + 1), contents: line.slice(0, tab) };
    });
}

/**
 * The name of the artifact that a check leaves behind when it passes. It changes when any file that
 * the check reads is added, removed, renamed or edited.
 */
export function markerName(check: CheckId, files: TreeFile[]): string {
  const hash = createHash('sha256');
  for (const { path, contents } of files) {
    if (reads(check, path)) hash.update(`${contents}\t${path}\0`);
  }
  return `passed-${check}-${hash.digest('hex').slice(0, 40)}`;
}

/** The part of GitHub's answer about artifacts that says whether to trust one. */
export interface ArtifactList {
  artifacts: {
    expired: boolean;
    workflow_run?: { repository_id?: number; head_repository_id?: number } | null;
  }[];
}

/**
 * Whether one of these artifacts proves that a check passed. A pull request from a fork can upload
 * anything under any name, so only runs of this repo's own branches count.
 */
export function provesAPass({ artifacts }: ArtifactList): boolean {
  return artifacts.some(({ expired, workflow_run: run }) => {
    if (expired || run?.repository_id === undefined) return false;
    return run.repository_id === run.head_repository_id;
  });
}

export interface Plan {
  /** What each check's artifact is called if it passes. */
  markers: Record<CheckId, string>;
  /** The checks that don't have to run. */
  passed: CheckId[];
}

/** Looks up every check. One that can't be looked up runs. */
export async function planChecks(
  files: TreeFile[],
  findArtifacts: (name: string) => Promise<ArtifactList>,
): Promise<Plan> {
  const markers = Object.fromEntries(
    checkIds.map((check) => [check, markerName(check, files)]),
  ) as Plan['markers'];
  const hasPassed = await Promise.all(
    checkIds.map(async (check) => {
      try {
        return provesAPass(await findArtifacts(markers[check]));
      } catch (error) {
        console.log(`Couldn't look up ${check}, so it runs: ${String(error)}`);
        return false;
      }
    }),
  );
  return { markers, passed: checkIds.filter((_, index) => hasPassed[index]) };
}
