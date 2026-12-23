import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { levelSummarySchema } from '../../web/src/levels/recording.ts';

const moduleId = 'virtual:level-summaries';
const resolvedId = `\0${moduleId}`;

/** Gives the map every Level's title and topics without the rest of its Recording. */
export function levelSummaries(repoRoot: string): Plugin {
  const folder = path.join(repoRoot, 'web/src/levels/recordings');
  return {
    name: 'level-summaries',
    resolveId: (id) => (id === moduleId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return undefined;
      const summaries = readdirSync(folder)
        .filter((name) => name.endsWith('.json'))
        .map((name) => {
          const file = path.join(folder, name);
          this.addWatchFile(file);
          return levelSummarySchema.parse(JSON.parse(readFileSync(file, 'utf8')));
        });
      return `export default ${JSON.stringify(summaries)};`;
    },
  };
}
