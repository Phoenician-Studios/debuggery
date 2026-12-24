import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nodeTestResults, reportingEnv } from '../incidents/nodeTestResults.ts';
import { surefireResults } from '../incidents/surefire.ts';
import type { TestResult } from '../incidents/testResult.ts';
import { listFiles } from '../levels/files.ts';
import { exec } from '../levels/runners/exec.ts';
import { runMavenTests } from '../levels/runners/maven.ts';
import { nodeRunner } from '../levels/runners/node.ts';
import type { ReviewSpec } from './spec.ts';

export const packagesDir = fileURLToPath(new URL('../../node_modules', import.meta.url));

/** What recording a code review needs to know about the language its project is written in. */
interface ReviewLanguage {
  /** Says what keeps a project from looking finished: its types, or its own tests. */
  check: (folder: string) => Promise<string[]>;
  /** Runs the tests and returns what each one said. */
  runTests: (folder: string) => Promise<TestResult[]>;
  /** Whether several versions of a project can be checked at the same time. */
  checksInParallel: boolean;
}

const typescript: ReviewLanguage = {
  async check(folder) {
    const [types, tests] = await Promise.all([typecheck(folder), nodeRunner.run(folder)]);
    return [
      ...(types.code === 0 ? [] : [`it doesn't type-check\n${types.output}`]),
      ...(tests.passed ? [] : [`its tests should pass\n${tests.output}`]),
    ];
  },
  async runTests(folder) {
    await nodeRunner.run(folder, reportingEnv(folder));
    return nodeTestResults(folder);
  },
  checksInParallel: true,
};

const java: ReviewLanguage = {
  // Throws when the project doesn't compile.
  async check(folder) {
    const { code, output } = await runMavenTests(folder);
    return code === 0 ? [] : [`its tests should pass\n${output}`];
  },
  async runTests(folder) {
    await runMavenTests(folder);
    return surefireResults(folder);
  },
  // Two Maven runs that download the same library at once can break each other's copy.
  checksInParallel: false,
};

export const reviewLanguages: Record<ReviewSpec['language'], ReviewLanguage> = { java, typescript };

async function typecheck(folder: string) {
  const options = [
    '--noEmit',
    '--strict',
    '--noUncheckedIndexedAccess',
    '--allowImportingTsExtensions',
    '--erasableSyntaxOnly',
    '--skipLibCheck',
    ...['--module', 'NodeNext', '--target', 'ES2023', '--types', 'node'],
  ];
  const files = (await listFiles(folder)).filter((file) => file.endsWith('.ts'));
  const compiler = join(packagesDir, 'typescript/bin/tsc');
  return exec(process.execPath, [compiler, ...options, ...files], { cwd: folder });
}
