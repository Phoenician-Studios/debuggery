import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { z } from 'zod/mini';
import { incidentSummarySchema } from '../../web/src/catalog/incidentRecording.ts';
import { problemTermsSchema, problemSummarySchema } from '../../web/src/catalog/problemSpec.ts';
import { reviewSummarySchema } from '../../web/src/catalog/reviewRecording.ts';
import { levelReportSchema, levelSummarySchema } from '../../web/src/levels/recording.ts';
import { inOrder } from './inOrder.ts';

interface SummaryList {
  /** What the site imports to get the list. */
  moduleId: string;
  listFiles: () => string[];
  schema: z.ZodMiniType<{ id: string }>;
  /** A JSON list of every id, gentlest first. Without one, the list follows the file names. */
  orderFile?: string;
}

/** Gives the map every Level's title and topics without the rest of its Recording. */
export function levelSummaries(repoRoot: string): Plugin {
  return summaries({
    moduleId: 'virtual:level-summaries',
    listFiles: () => jsonFilesIn(path.join(repoRoot, 'web/src/levels/recordings')),
    schema: levelSummarySchema,
    orderFile: path.join(repoRoot, 'levels/order.json'),
  });
}

/** Gives the list of Levels every bug report. */
export function levelReports(repoRoot: string): Plugin {
  return summaries({
    moduleId: 'virtual:level-reports',
    listFiles: () => jsonFilesIn(path.join(repoRoot, 'web/src/levels/recordings')),
    schema: levelReportSchema,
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

/** The same for code reviews, without the diffs. */
export function reviewSummaries(repoRoot: string): Plugin {
  return summaries({
    moduleId: 'virtual:review-summaries',
    listFiles: () => jsonFilesIn(path.join(repoRoot, 'web/src/reviews/recordings')),
    schema: reviewSummarySchema,
  });
}

/** Gives the Problems page every title and difficulty without the hints, tests and solutions. */
export function problemSummaries(repoRoot: string): Plugin {
  return summaries({
    moduleId: 'virtual:problem-summaries',
    listFiles: () => problemJsonFiles(repoRoot),
    schema: problemSummarySchema,
    orderFile: path.join(repoRoot, 'problems/order.json'),
  });
}

/** Gives the search in Learn the names of each Problem's pattern, apart from what the lists show. */
export function problemTerms(repoRoot: string): Plugin {
  return summaries({
    moduleId: 'virtual:problem-terms',
    listFiles: () => problemJsonFiles(repoRoot),
    schema: problemTermsSchema,
  });
}

function problemJsonFiles(repoRoot: string): string[] {
  const folder = path.join(repoRoot, 'problems');
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => path.join(folder, name, 'problem.json'));
}

function jsonFilesIn(folder: string): string[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith('.json'))
    .map((name) => path.join(folder, name));
}

function summaries({ moduleId, listFiles, schema, orderFile }: SummaryList): Plugin {
  const resolvedId = `\0${moduleId}`;
  return {
    name: moduleId.replace('virtual:', ''),
    resolveId: (id) => (id === moduleId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return undefined;
      const readJson = (file: string): unknown => {
        this.addWatchFile(file);
        return JSON.parse(readFileSync(file, 'utf8'));
      };
      const found = listFiles().map((file) => schema.parse(readJson(file)));
      const list = orderFile
        ? inOrder(
            found,
            z.array(z.string()).parse(readJson(orderFile)),
            path.basename(path.dirname(orderFile)),
          )
        : found;
      return `export default ${JSON.stringify(list)};`;
    },
  };
}
