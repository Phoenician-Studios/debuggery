import type { ReviewFile } from '../catalog/reviewRecording.ts';
import type { LineRef } from '../line-hunt/line.ts';
import { readRows } from './diffRows.ts';

/** Where a comment is, the way the diff numbers it, such as "renewLoan.ts, line 37". */
export function placeName(files: readonly ReviewFile[], { file, line }: LineRef): string {
  const lines = files.find(({ path }) => path === file)?.lines ?? [];
  const row = readRows(lines).find((each) => each.line === line);
  const name = file.split('/').at(-1);
  if (!row) return `${name}`;
  return `${name}, ${row.kind === 'removed' ? 'removed line' : 'line'} ${row.number}`;
}

/** The id of a line's element, so that a list can lead to it. */
export function lineElementId({ file, line }: LineRef): string {
  return `diff-${file.replaceAll(/[^a-zA-Z0-9]+/g, '-')}-${line}`;
}

/** The id of the reviewer's comment about a problem. Two of them can be under the same line. */
export function commentElementId(pointId: string): string {
  return `comment-${pointId}`;
}

export const resultsElementId = 'review-results';
export const changesElementId = 'review-changes';
