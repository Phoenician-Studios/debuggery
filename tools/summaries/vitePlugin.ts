import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import type { z } from 'zod/mini';
import { incidentSummarySchema } from '../../web/src/incidents/recording.ts';
import { levelSummarySchema } from '../../web/src/levels/recording.ts';
import { problemSummarySchema } from '../../web/src/problems/problem.ts';

interface SummaryList {
  /** What the site imports to get the list. */
  moduleId: string;
  listFiles: () => string[];
  schema: z.ZodMiniType;
}

/** Gives the map every Level's title and topics without the rest of its Recording. */
export function levelSummaries(repoRoot: string): Plugin {
  return summaries({
    moduleId: 'virtual:level-summaries',
    listFiles: () => jsonFilesIn(path.join(repoRoot, 'web/src/levels/recordings')),
    schema: levelSummarySchema,
  });
}

/** The same for incidents, without the logs and the code. */
export function incidentSummaries(repoRoot: string): Plugin {
  return summaries({
    moduleId: 'virtual:incident-summaries',
    listFiles: () => jsonFilesIn(path.join(repoRoot, 'web/src/incidents/recordings')),
    schema: incidentSummarySchema,
  });
}

/** Gives the Problems page every title and difficulty without the hints, tests and solutions. */
export function problemSummaries(repoRoot: string): Plugin {
  const folder = path.join(repoRoot, 'problems');
  return summaries({
    moduleId: 'virtual:problem-summaries',
    listFiles: () =>
      readdirSync(folder, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map(({ name }) => path.join(folder, name, 'problem.json')),
    schema: problemSummarySchema,
  });
}

function jsonFilesIn(folder: string): string[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith('.json'))
    .map((name) => path.join(folder, name));
}

function summaries({ moduleId, listFiles, schema }: SummaryList): Plugin {
  const resolvedId = `\0${moduleId}`;
  return {
    name: moduleId.replace('virtual:', ''),
    resolveId: (id) => (id === moduleId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return undefined;
      const list = listFiles().map((file) => {
        this.addWatchFile(file);
        return schema.parse(JSON.parse(readFileSync(file, 'utf8')));
      });
      return `export default ${JSON.stringify(list)};`;
    },
  };
}
