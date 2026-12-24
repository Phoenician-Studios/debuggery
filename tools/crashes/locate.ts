import type { SourceMap } from 'node:module';

/** The line of our source behind a place in a built file, such as `web/src/App.tsx:42`. */
export function locate(map: SourceMap, line: number, column: number): string | null {
  // Browsers count both from 1, and source maps from 0.
  const entry = map.findEntry(line - 1, column - 1);
  if (!('originalSource' in entry)) return null;
  return `${entry.originalSource.replace(/^(\.\.\/)+/, '')}:${entry.originalLine + 1}`;
}
