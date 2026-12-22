import type { LevelSpec } from '../spec.ts';
import { mavenRunner } from './maven.ts';
import { nodeRunner } from './node.ts';
import type { Runner } from './types.ts';

const runnersByLanguage: Record<LevelSpec['language'], Runner> = {
  java: mavenRunner,
  javascript: nodeRunner,
};

export function runnerFor(language: LevelSpec['language']): Runner {
  return runnersByLanguage[language];
}
