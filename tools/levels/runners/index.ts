import type { LevelSpec } from '../spec.ts';
import { mavenRunner } from './maven.ts';
import { nodeRunner } from './node.ts';
import { pythonRunner } from './python.ts';
import type { Runner } from './types.ts';

const runnersByLanguage: Record<LevelSpec['language'], Runner> = {
  java: mavenRunner,
  javascript: nodeRunner,
  // Node 22.18+ runs .ts files directly by stripping the types, so no build step is needed.
  typescript: nodeRunner,
  python: pythonRunner,
};

export function runnerFor(language: LevelSpec['language']): Runner {
  return runnersByLanguage[language];
}
